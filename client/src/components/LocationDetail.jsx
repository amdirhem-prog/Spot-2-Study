import { useEffect, useState } from "react";
import { fetchLocation } from "../fetchLocations.js";
import { navigate } from "../navigation.js";
import LocationReviews from "./LocationReviews.jsx";
import FavoriteButton from "./FavoriteButton.jsx";
import ShareLocation from "./ShareLocation.jsx";

const ON_CAMPUS = "on-campus";

export default function LocationDetail({ locationId }) {
  const [location, setLocation] = useState(undefined);
  const [error, setError] = useState("");
  const [photoFailed, setPhotoFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLocation(undefined);
    setError("");
    setPhotoFailed(false);
    fetchLocation(locationId)
      .then((data) => !cancelled && setLocation(data))
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
    };
  }, [locationId]);

  function goBack(event) {
    event.preventDefault();
    if (window.history.state?.fromList) window.history.back();
    else navigate("/");
  }

  const backLink = (
    <a className="back-link" href="/" onClick={goBack}>
      ← Back to study locations
    </a>
  );

  if (error) return <section className="view">{backLink}<p className="message error">{error}</p></section>;
  if (location === undefined) return <section className="view">{backLink}<p className="message">Loading…</p></section>;
  if (location === null) {
    return (
      <section className="view">
        {backLink}
        <p className="message">Study location not found.</p>
      </section>
    );
  }

  const onCampus = location.categories.includes(ON_CAMPUS);
  const otherCategories = location.categories.filter((category) => category !== ON_CAMPUS);
  const closed = location.status === "closed";

  return (
    <section className="view location-detail">
      {backLink}
      <div className="location-card-header">
        <h2>{location.name}</h2>
        <span className={onCampus ? "campus-label on-campus" : "campus-label off-campus"}>
          {onCampus ? "On campus" : "Off campus"}
        </span>
      </div>
      <FavoriteButton locationId={location.location_id} locationName={location.name} />
      <ShareLocation locationId={location.location_id} locationName={location.name} />
      <p className="location-address">{location.address}</p>
      <div className="location-meta">
        {otherCategories.map((category) => (
          <span key={category} className="category-tag">
            {category}
          </span>
        ))}
        <span className={closed ? "status closed" : "status open"}>{closed ? "Closed" : "Open"}</span>
      </div>
      {closed && location.closure_reason && <p className="closure-reason">{location.closure_reason}</p>}
      {location.photo_url && !photoFailed && (
        <img
          className="location-photo"
          src={location.photo_url}
          alt={location.name}
          onError={() => setPhotoFailed(true)}
        />
      )}
      <dl className="detail-list">
        <dt>Operating hours</dt>
        <dd>{location.operating_hours}</dd>
        <dt>Noise level</dt>
        <dd>{location.noise_level}</dd>
        <dt>Wi-Fi</dt>
        <dd>{location.wifi_available ? "Available" : "Not available"}</dd>
        <dt>Amenities</dt>
        <dd>{location.amenities}</dd>
        {location.description && (
          <>
            <dt>Environment</dt>
            <dd>{location.description}</dd>
          </>
        )}
      </dl>
      <LocationReviews locationId={location.location_id} />
    </section>
  );
}
