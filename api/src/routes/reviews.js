import express from "express";
import { z } from "zod";
import { supabase } from "../lib/supabase.js";
import { NewReview, REVIEW_COLUMNS, toReview } from "./locations.js";

// Edit or delete your own review (US-13). Mounted behind requireUser; a review can only be
// changed by the student who wrote it (req.user.user_id), and edits use the US-09 validation.
export const router = express.Router();

const ReviewId = z.string().uuid();

// Responds 404 or 403 and returns false unless the review exists and belongs to the signed-in student.
async function checkOwnReview(req, res) {
  if (!ReviewId.safeParse(req.params.review_id).success) {
    res.status(404).json({ error: "Review not found" });
    return false;
  }
  const { data, error } = await supabase
    .from("reviews")
    .select("user_id")
    .eq("review_id", req.params.review_id)
    .maybeSingle();
  if (error) throw error;
  if (!data) {
    res.status(404).json({ error: "Review not found" });
    return false;
  }
  if (data.user_id !== req.user.user_id) {
    res.status(403).json({ error: "You can only change your own reviews" });
    return false;
  }
  return true;
}

// PUT /api/reviews/:review_id -> replace the editable fields of your review. An omitted
// visit_datetime keeps the current one; omitted optional text fields are cleared.
router.put("/:review_id", async (req, res, next) => {
  try {
    if (!(await checkOwnReview(req, res))) return;
  } catch (err) {
    return next(err);
  }

  const parse = NewReview.safeParse(req.body ?? {});
  if (!parse.success) return res.status(400).json({ error: parse.error.flatten() });

  const { data, error } = await supabase
    .from("reviews")
    .update(parse.data)
    .eq("review_id", req.params.review_id)
    .eq("user_id", req.user.user_id)
    .select(REVIEW_COLUMNS)
    .single();
  if (error) return next(error);
  return res.json(toReview(data));
});

// DELETE /api/reviews/:review_id -> delete your review
router.delete("/:review_id", async (req, res, next) => {
  try {
    if (!(await checkOwnReview(req, res))) return;
  } catch (err) {
    return next(err);
  }

  const { error } = await supabase
    .from("reviews")
    .delete()
    .eq("review_id", req.params.review_id)
    .eq("user_id", req.user.user_id);
  if (error) return next(error);
  return res.status(204).end();
});
