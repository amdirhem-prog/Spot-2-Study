import { useState } from "react";
import { apiErrorMessage, requestJson, useAuth } from "../auth.jsx";
import AuthPrompt from "./AuthPrompt.jsx";

// A time (default: now) in the local format a datetime-local input expects (YYYY-MM-DDTHH:mm).
function toInputTime(value = Date.now()) {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

// Submits a new review, or edits the signed-in student's own review when `review` is given (US-13).
export default function ReviewForm({ locationId, review, onSubmitted, onCancel }) {
  const { session, clearSession } = useAuth();
  const [rating, setRating] = useState(review?.star_rating ?? 0);
  const [initialVisit] = useState(() => toInputTime(review?.visit_datetime));
  const [visit, setVisit] = useState(initialVisit);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);

  if (!session) return <AuthPrompt action="rate this location" className="review-signin-prompt" />;

  async function onSubmit(event) {
    event.preventDefault();
    if (!rating) return setError("Choose a star rating from 1 to 5.");
    if (!visit) return setError("Enter the date and time of your visit.");
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    const { response, data } = await requestJson(
      review ? "PUT" : "POST",
      review
        ? `/api/reviews/${encodeURIComponent(review.review_id)}`
        : `/api/locations/${encodeURIComponent(locationId)}/reviews`,
      {
        star_rating: rating,
        comments: form.get("comments"),
        // An unchanged visit time is left out of an edit so the stored value keeps its seconds.
        visit_datetime: review && visit === initialVisit ? undefined : new Date(visit).toISOString(),
        seating_feedback: form.get("seating_feedback"),
        wifi_feedback: form.get("wifi_feedback"),
      },
      session.access_token
    ).catch(() => ({ response: { ok: false, status: 0 }, data: null }));
    setBusy(false);
    if (response.status === 401) return clearSession();
    if (!response.ok) return setError(apiErrorMessage(data, `Could not save your review (${response.status})`));
    if (review) return onSubmitted();
    setRating(0);
    setVisit(toInputTime());
    setFormKey((key) => key + 1);
    onSubmitted();
  }

  return (
    <form key={formKey} className={review ? "review-form review-edit" : "review-form"} onSubmit={onSubmit} noValidate>
      <h4>{review ? "Edit your review" : "Rate this location"}</h4>
      <fieldset className="star-input">
        <legend>Star rating</legend>
        {[1, 2, 3, 4, 5].map((value) => (
          <label key={value} title={`${value} out of 5 stars`}>
            <input
              type="radio"
              name="star_rating"
              value={value}
              checked={rating === value}
              onChange={() => setRating(value)}
            />
            <span aria-hidden="true" className={value <= rating ? "star selected" : "star"}>
              ★
            </span>
            <span className="visually-hidden">{value} out of 5 stars</span>
          </label>
        ))}
      </fieldset>
      <label>
        Visit date and time
        <input type="datetime-local" value={visit} onChange={(event) => setVisit(event.target.value)} required />
      </label>
      <label>
        Comments (optional)
        <textarea name="comments" rows={3} defaultValue={review?.comments ?? ""} />
      </label>
      <label>
        Seating feedback (optional)
        <input name="seating_feedback" defaultValue={review?.seating_feedback ?? ""} />
      </label>
      <label>
        Wi-Fi feedback (optional)
        <input name="wifi_feedback" defaultValue={review?.wifi_feedback ?? ""} />
      </label>
      {error && <p className="message error" role="alert">{error}</p>}
      <div className="form-actions">
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? "Saving…" : review ? "Save changes" : "Submit review"}
        </button>
        {review && (
          <button type="button" className="link-button" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
