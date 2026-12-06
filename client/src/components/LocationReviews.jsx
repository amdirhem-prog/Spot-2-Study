import { useEffect, useState } from "react";
import { apiErrorMessage, requestJson, useAuth } from "../auth.jsx";
import { fetchLocationReviews } from "../fetchLocations.js";
import ReviewForm from "./ReviewForm.jsx";

// Fills the stars to the exact rating, so an average of 4.5 shows four and a half stars.
function Stars({ rating }) {
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
      <span aria-hidden="true">☆☆☆☆☆</span>
      <span className="stars-filled" aria-hidden="true" style={{ width: `${(rating / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}

function formatVisit(value) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default function LocationReviews({ locationId }) {
  const { session, clearSession } = useAuth();
  const [loaded, setLoaded] = useState({ locationId: null, ratings: undefined });
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [actionError, setActionError] = useState("");
  const reload = () => setReloadCount((count) => count + 1);

  // Usernames are unique, so a review whose username matches the session's is the student's own.
  const isOwn = (review) => Boolean(session) && review.username === session.user?.username;

  async function deleteReview(review) {
    if (!window.confirm("Delete your review? This cannot be undone.")) return;
    setActionError("");
    const { response, data } = await requestJson(
      "DELETE",
      `/api/reviews/${encodeURIComponent(review.review_id)}`,
      undefined,
      session.access_token
    ).catch(() => ({ response: { ok: false, status: 0 }, data: null }));
    if (response.status === 401) return clearSession();
    if (!response.ok) return setActionError(apiErrorMessage(data, `Could not delete your review (${response.status})`));
    reload();
  }

  useEffect(() => {
    let cancelled = false;
    setError("");
    fetchLocationReviews(locationId)
      .then((data) => !cancelled && setLoaded({ locationId, ratings: data }))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [locationId, reloadCount]);

  // Ratings from a previously viewed location are not shown while this one loads; a reload after
  // submitting a review keeps the current list on screen.
  const ratings = loaded.locationId === locationId ? loaded.ratings : undefined;

  let content;
  if (error) content = <p className="message error">{error}</p>;
  else if (ratings === undefined) content = <p className="message">Loading ratings…</p>;
  else if (!ratings || ratings.rating_count === 0) content = <p className="message">No ratings yet.</p>;
  else {
    content = (
      <>
        <p className="rating-summary">
          <Stars rating={ratings.average_rating} />
          <span>
            {ratings.average_rating} average from {ratings.rating_count}{" "}
            {ratings.rating_count === 1 ? "rating" : "ratings"}
          </span>
        </p>
        <ul className="review-list">
          {ratings.reviews.map((review) =>
            editingId === review.review_id && isOwn(review) ? (
              <li key={review.review_id} className="review">
                <ReviewForm
                  locationId={locationId}
                  review={review}
                  onSubmitted={() => {
                    setEditingId(null);
                    reload();
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </li>
            ) : (
              <li key={review.review_id} className="review">
                <div className="review-header">
                  <Stars rating={review.star_rating} />
                  <span className="review-author">{review.username}</span>
                </div>
                <p className="review-visit">Visited {formatVisit(review.visit_datetime)}</p>
                {review.comments && <p className="review-comments">{review.comments}</p>}
                <dl className="detail-list review-feedback">
                  <dt>Seating</dt>
                  <dd>{review.seating_feedback || "No feedback"}</dd>
                  <dt>Wi-Fi</dt>
                  <dd>{review.wifi_feedback || "No feedback"}</dd>
                </dl>
                {isOwn(review) && (
                  <div className="review-actions">
                    <button
                      type="button"
                      className="link-button"
                      onClick={() => {
                        setActionError("");
                        setEditingId(review.review_id);
                      }}
                    >
                      Edit
                    </button>
                    <button type="button" className="link-button" onClick={() => deleteReview(review)}>
                      Delete
                    </button>
                  </div>
                )}
              </li>
            )
          )}
        </ul>
      </>
    );
  }

  return (
    <section className="location-reviews" aria-labelledby="ratings-heading">
      <h3 id="ratings-heading">Student ratings</h3>
      {actionError && <p className="message error" role="alert">{actionError}</p>}
      {content}
      <ReviewForm locationId={locationId} onSubmitted={reload} />
    </section>
  );
}
