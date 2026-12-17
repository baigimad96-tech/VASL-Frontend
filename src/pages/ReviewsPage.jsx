import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { apiRequest } from "../lib/api.js";
import {
  fetchPublicResource,
  getCachedPublicResource,
} from "../lib/publicResources.js";

function ReviewCard({ review, status }) {
  return (
    <article className="review-card">
      <div aria-label={`${review.rating} out of 5 stars`} className="review-stars">
        {"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
      </div>
      {review.title && <h3>{review.title}</h3>}
      <p>{review.comment}</p>
      <div className="review-card-footer">
        <strong>{review.name}</strong>
        <time dateTime={review.createdAt}>
          {new Date(review.createdAt).toLocaleDateString()}
        </time>
      </div>
      {status && <span className={`review-status review-status-${review.status}`}>{status}</span>}
    </article>
  );
}

export default function ReviewsPage() {
  const { user } = useAuth();
  const cachedReviews = getCachedPublicResource("/reviews");
  const [reviews, setReviews] = useState(() =>
    (cachedReviews || []).filter((review) => review.status === "approved"),
  );
  const [myReviews, setMyReviews] = useState([]);
  const [loading, setLoading] = useState(cachedReviews === null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState({ rating: "0", title: "", comment: "" });

  const loadReviews = useCallback(async (force = false) => {
    setError("");
    try {
      const [allReviews, ownReviews] = await Promise.all([
        fetchPublicResource("/reviews", { force }),
        user ? apiRequest("/reviews/mine") : Promise.resolve([]),
      ]);
      setReviews(allReviews.filter((review) => review.status === "approved"));
      setMyReviews(ownReviews);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  async function submitReview(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await apiRequest("/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          rating: Number(values.rating),
        }),
      });
      setValues({ rating: "0", title: "", comment: "" });
      await loadReviews(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  const averageRating = reviews.length
    ? (
        reviews.reduce((sum, review) => sum + review.rating, 0) /
        reviews.length
      ).toFixed(1)
    : null;

  return (
    <section className="reviews-page">
      <header className="reviews-heading">
        <span className="eyebrow">VASL EXPERIENCES</span>
        <h1>Words from our guests.</h1>
        <p>
          Read customer reviews and share your experience with the lounge.
          {averageRating && ` Current public rating: ${averageRating}/5 from ${reviews.length} reviews.`}
        </p>
      </header>

      {error && <p className="error-message" role="alert">{error}</p>}
      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading reviews"
          className="reviews-grid reviews-loading"
          role="status"
        >
          {[0, 1, 2].map((item) => (
            <article aria-hidden="true" className="review-skeleton" key={item}>
              <span className="product-skeleton-line product-skeleton-category" />
              <span className="product-skeleton-line product-skeleton-title" />
              <span className="product-skeleton-line product-skeleton-description" />
              <span className="product-skeleton-line product-skeleton-description short" />
              <span className="product-skeleton-line review-skeleton-author" />
            </article>
          ))}
        </div>
      ) : reviews.length ? (
        <div className="reviews-grid">
          {reviews.map((review) => <ReviewCard key={review.id} review={review} />)}
        </div>
      ) : (
        <p className="empty-state">No public reviews have been shared yet.</p>
      )}

      <section className="review-contribute">
        <div>
          <span className="eyebrow">SHARE YOUR EXPERIENCE</span>
          <h2>{user ? "Share your experience." : "Visited us recently?"}</h2>
          <p>
            {user
              ? "Your review will be sent to the VASL team for approval before it appears publicly."
              : "Log in or create an account to send your review to the VASL team for approval."}
          </p>
        </div>
        {user ? (
          <form className="review-form" onSubmit={submitReview}>
            <fieldset className="rating-picker">
              <legend>Rating</legend>
              <div className="rating-star-options">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <label className="rating-star-option" key={rating}>
                    <input
                      aria-label={`Select ${rating} star${rating === 1 ? "" : "s"}`}
                      checked={Number(values.rating) === rating}
                      name="review-rating"
                      onChange={() => setValues((current) => ({ ...current, rating: String(rating) }))}
                      required
                      type="radio"
                      value={rating}
                    />
                    <span
                      aria-hidden="true"
                      className={`rating-star${rating <= Number(values.rating) ? " is-filled" : ""}`}
                    >
                      {rating <= Number(values.rating) ? "★" : "☆"}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label>
              Title (optional)
              <input
                maxLength={120}
                onChange={(event) => setValues((current) => ({ ...current, title: event.target.value }))}
                value={values.title}
              />
            </label>
            <label>
              Your review
              <textarea
                maxLength={3000}
                onChange={(event) => setValues((current) => ({ ...current, comment: event.target.value }))}
                required
                rows={5}
                value={values.comment}
              />
            </label>
            <div className="review-form-actions">
              <button className="button button-dark" disabled={saving} type="submit">
                {saving ? "Submitting…" : "Submit"}
              </button>
            </div>
          </form>
        ) : (
          <Link className="button button-dark" state={{ from: { pathname: "/reviews" } }} to="/login">
            Log in to review
          </Link>
        )}
      </section>

      {user && (
        <section className="my-reviews">
          <h2>Your submissions</h2>
          {myReviews.length ? (
            <div className="reviews-grid">
              {myReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  status={
                    review.status === "approved"
                      ? "Published"
                      : review.status === "rejected"
                        ? "Not approved"
                        : "Pending approval"
                  }
                />
              ))}
            </div>
          ) : (
            <p className="empty-state">You haven’t posted a review yet.</p>
          )}
        </section>
      )}
    </section>
  );
}
