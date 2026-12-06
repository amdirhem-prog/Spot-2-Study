import { useState } from "react";
import { apiErrorMessage, postJson, useAuth } from "../auth.jsx";
import { navigate } from "../navigation.js";

// Current local time in the format a datetime-local input expects (YYYY-MM-DDTHH:mm).
function nowForInput() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

function goToAuth(event, path) {
  event.preventDefault();
  navigate(path, { returnTo: window.location.pathname });
}

export default function ReviewForm({ locationId, onSubmitted }) {
  const { session, clearSession } = useAuth();
  const [rating, setRating] = useState(0);
  const [visit, setVisit] = useState(nowForInput);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);

  if (!session) {
    return (
      <p className="review-signin-prompt">
        <a href="/sign-in" onClick={(event) => goToAuth(event, "/sign-in")}>
          Sign in
        </a>{" "}
        or{" "}
        <a href="/register" onClick={(event) => goToAuth(event, "/register")}>
          register
        </a>{" "}
        to rate this location.
      </p>
    );
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!rating) return setError("Choose a star rating from 1 to 5.");
    if (!visit) return setError("Enter the date and time of your visit.");
    const form = new FormData(event.currentTarget);
    setError("");
    setBusy(true);
    const { response, data } = await postJson(
      `/api/locations/${encodeURIComponent(locationId)}/reviews`,
      {
        star_rating: rating,
        comments: form.get("comments"),
        visit_datetime: new Date(visit).toISOString(),
        seating_feedback: form.get("seating_feedback"),
        wifi_feedback: form.get("wifi_feedback"),
      },
      session.access_token
    ).catch(() => ({ response: { ok: false, status: 0 }, data: null }));
    setBusy(false);
    if (response.status === 401) return clearSession();
    if (!response.ok) return setError(apiErrorMessage(data, `Could not submit your review (${response.status})`));
    setRating(0);
    setVisit(nowForInput());
    setFormKey((key) => key + 1);
    onSubmitted();
  }

  return (
    <form key={formKey} className="review-form" onSubmit={onSubmit} noValidate>
      <h4>Rate this location</h4>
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
        <textarea name="comments" rows={3} />
      </label>
      <label>
        Seating feedback (optional)
        <input name="seating_feedback" />
      </label>
      <label>
        Wi-Fi feedback (optional)
        <input name="wifi_feedback" />
      </label>
      {error && <p className="message error" role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={busy}>
        {busy ? "Submitting…" : "Submit review"}
      </button>
    </form>
  );
}
