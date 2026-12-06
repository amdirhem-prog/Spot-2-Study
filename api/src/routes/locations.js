import express from "express";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";
import { requireUser } from "../middleware/requireUser.js";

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

export const LOCATION_COLUMNS = "*, location_categories(categories(category_name))";

export function toLocation(row) {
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
    .select(LOCATION_COLUMNS)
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
    .select(LOCATION_COLUMNS)
    .eq("location_id", req.params.id)
    .maybeSingle();
  if (error) return next(error);
  if (!data) return res.status(404).json({ error: "Study location not found" });
  return res.json(toLocation(data));
});

// Reviewers are identified by username only, never by email address or phone number.
export const REVIEW_COLUMNS = "review_id, star_rating, comments, visit_datetime, seating_feedback, wifi_feedback, users(username)";
export const toReview = ({ users, ...review }) => ({ ...review, username: users?.username ?? null });

async function locationExists(locationId) {
  if (!LocationId.safeParse(locationId).success) return false;
  const { data, error } = await supabase
    .from("study_locations")
    .select("location_id")
    .eq("location_id", locationId)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

// GET /api/locations/:id/reviews -> ratings from other students (US-08), open to visitors.
router.get("/:id/reviews", async (req, res, next) => {
  try {
    if (!(await locationExists(req.params.id))) return res.status(404).json({ error: "Study location not found" });
  } catch (err) {
    return next(err);
  }

  const { data, error } = await supabase
    .from("reviews")
    .select(REVIEW_COLUMNS)
    .eq("location_id", req.params.id)
    .order("visit_datetime", { ascending: false });
  if (error) return next(error);

  const reviews = data.map(toReview);
  const total = reviews.reduce((sum, review) => sum + review.star_rating, 0);
  const average_rating = reviews.length ? Math.round((total / reviews.length) * 10) / 10 : null;
  return res.json({ average_rating, rating_count: reviews.length, reviews });
});

const optionalText = z
  .string()
  .trim()
  .nullish()
  .transform((value) => value || null);

// Seating and Wi-Fi feedback stay optional until Analyst Open Question 5 is answered.
export const NewReview = z
  .object({
    star_rating: z.number().int().min(1).max(5),
    comments: optionalText,
    visit_datetime: z.string().datetime({ offset: true }).optional(),
    seating_feedback: optionalText,
    wifi_feedback: optionalText,
  })
  .strict();

// POST /api/locations/:id/reviews -> submit a review (US-09). Requires sign-in; the
// review is linked to the signed-in user from the session, never a user_id in the body.
router.post("/:id/reviews", requireUser, async (req, res, next) => {
  try {
    if (!(await locationExists(req.params.id))) return res.status(404).json({ error: "Study location not found" });
  } catch (err) {
    return next(err);
  }

  const parse = NewReview.safeParse(req.body ?? {});
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { data, error } = await supabase
    .from("reviews")
    .insert({ ...parse.data, user_id: req.user.user_id, location_id: req.params.id })
    .select(REVIEW_COLUMNS)
    .single();
  if (error) return next(error);
  return res.status(201).json(toReview(data));
});
