import express from "express";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";

export const router = express.Router();

const booleanParam = z.enum(["true", "false"]).transform((value) => value === "true");

// Search (US-01) and Browse (US-02) share these parameters so both views get the same
// results (US-12). Unknown parameters are rejected rather than silently ignored; distance,
// open-now and noise-level filters wait on Analyst Open Questions 1, 3 and 4.
const LocationQuery = z
  .object({
    q: z.string().trim().max(100).optional(),
    wifi: booleanParam.optional(),
    on_campus: booleanParam.optional(),
  })
  .strict();

const ON_CAMPUS = "on-campus";

function toLocation(row) {
  const { location_categories, ...location } = row;
  const categories = location_categories
    .map((link) => link.categories?.category_name)
    .filter(Boolean)
    .sort();
  return { ...location, categories };
}

function matchesTerm(location, term) {
  const needle = term.toLowerCase();
  return [location.name, location.address, location.description, location.amenities, ...location.categories]
    .filter(Boolean)
    .some((text) => text.toLowerCase().includes(needle));
}

// GET /api/locations?q=&wifi=&on_campus= -> study locations with their categories
router.get("/", async (req, res, next) => {
  const parse = LocationQuery.safeParse(req.query);
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const { q, wifi, on_campus } = parse.data;

  let query = supabase
    .from("study_locations")
    .select("*, location_categories(categories(category_name))")
    .order("name");
  if (wifi !== undefined) query = query.eq("wifi_available", wifi);

  const { data, error } = await query;
  if (error) return next(error);

  let locations = data.map(toLocation);
  if (q) locations = locations.filter((location) => matchesTerm(location, q));
  if (on_campus !== undefined) {
    locations = locations.filter((location) => location.categories.includes(ON_CAMPUS) === on_campus);
  }
  return res.json(locations);
});

const LocationId = z.string().uuid();

// GET /api/locations/:id -> one study location with its categories (US-07)
router.get("/:id", async (req, res, next) => {
  if (!LocationId.safeParse(req.params.id).success) {
    return res.status(404).json({ error: "Study location not found" });
  }
  const { data, error } = await supabase
    .from("study_locations")
    .select("*, location_categories(categories(category_name))")
    .eq("location_id", req.params.id)
    .maybeSingle();
  if (error) return next(error);
  if (!data) return res.status(404).json({ error: "Study location not found" });
  return res.json(toLocation(data));
});

// GET /api/locations/:id/reviews -> ratings from other students (US-08), open to visitors.
// Only the reviewer's username is returned, never their email address or phone number.
router.get("/:id/reviews", async (req, res, next) => {
  if (!LocationId.safeParse(req.params.id).success) {
    return res.status(404).json({ error: "Study location not found" });
  }
  const { data: location, error: locationError } = await supabase
    .from("study_locations")
    .select("location_id")
    .eq("location_id", req.params.id)
    .maybeSingle();
  if (locationError) return next(locationError);
  if (!location) return res.status(404).json({ error: "Study location not found" });

  const { data, error } = await supabase
    .from("reviews")
    .select("review_id, star_rating, comments, visit_datetime, seating_feedback, wifi_feedback, users(username)")
    .eq("location_id", req.params.id)
    .order("visit_datetime", { ascending: false });
  if (error) return next(error);

  const reviews = data.map(({ users, ...review }) => ({ ...review, username: users?.username ?? null }));
  const total = reviews.reduce((sum, review) => sum + review.star_rating, 0);
  const average_rating = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : null;
  return res.json({ average_rating, rating_count: reviews.length, reviews });
});
