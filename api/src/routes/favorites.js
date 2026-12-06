import express from "express";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";
import { LOCATION_COLUMNS, toLocation } from "./locations.js";

// Favorites (US-10). Mounted behind requireUser: every query is scoped to req.user.user_id,
// so students only ever see and change their own favorites.
export const router = express.Router();

const FAVORITE_COLUMNS = `favorite_id, location_id, saved_at, study_locations(${LOCATION_COLUMNS})`;

const toFavorite = ({ study_locations, ...favorite }) => ({ ...favorite, location: toLocation(study_locations) });

const LocationId = z.string().uuid();
const NewFavorite = z.object({ location_id: LocationId }).strict();

async function findFavorite(userId, locationId) {
  const { data, error } = await supabase
    .from("favorites")
    .select(FAVORITE_COLUMNS)
    .eq("user_id", userId)
    .eq("location_id", locationId)
    .maybeSingle();
  if (error) throw error;
  return data && toFavorite(data);
}

// GET /api/favorites -> the signed-in student's favorites, most recently saved first
router.get("/", async (req, res, next) => {
  const { data, error } = await supabase
    .from("favorites")
    .select(FAVORITE_COLUMNS)
    .eq("user_id", req.user.user_id)
    .order("saved_at", { ascending: false });
  if (error) return next(error);
  return res.json(data.map(toFavorite));
});

// POST /api/favorites { location_id } -> 201 when saved, 200 with the existing favorite if already saved
router.post("/", async (req, res, next) => {
  const parse = NewFavorite.safeParse(req.body ?? {});
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });
  const userId = req.user.user_id;
  const { location_id } = parse.data;

  try {
    const existing = await findFavorite(userId, location_id);
    if (existing) return res.status(200).json(existing);

    const { data: location, error: locationError } = await supabase
      .from("study_locations")
      .select("location_id")
      .eq("location_id", location_id)
      .maybeSingle();
    if (locationError) throw locationError;
    if (!location) return res.status(404).json({ error: "Study location not found" });

    const { data, error } = await supabase
      .from("favorites")
      .insert({ user_id: userId, location_id })
      .select(FAVORITE_COLUMNS)
      .single();
    // A concurrent save of the same location hits favorites_user_location_unique; return that favorite.
    if (error?.code === "23505") return res.status(200).json(await findFavorite(userId, location_id));
    if (error) throw error;
    return res.status(201).json(toFavorite(data));
  } catch (err) {
    return next(err);
  }
});

// DELETE /api/favorites/:location_id -> 204; removing a location that isn't saved also returns 204
router.delete("/:location_id", async (req, res, next) => {
  if (!LocationId.safeParse(req.params.location_id).success) {
    return res.status(404).json({ error: "Study location not found" });
  }
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", req.user.user_id)
    .eq("location_id", req.params.location_id);
  if (error) return next(error);
  return res.status(204).end();
});
