import { locationPath, navigate } from "../navigation.js";
import FavoriteButton from "./FavoriteButton.jsx";

const ON_CAMPUS = "on-campus";

export default function LocationCard({ location }) {
  const onCampus = location.categories.includes(ON_CAMPUS);
  const otherCategories = location.categories.filter((category) => category !== ON_CAMPUS);
  const closed = location.status === "closed";

  return (
    <li className="location-card">
      <div className="location-card-header">
        <h3>
          <a
            href={locationPath(location.location_id)}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              navigate(locationPath(location.location_id), { fromList: true });
            }}
          >
            {location.name}
          </a>
        </h3>
        <span className={onCampus ? "campus-label on-campus" : "campus-label off-campus"}>
          {onCampus ? "On campus" : "Off campus"}
        </span>
      </div>
      <FavoriteButton locationId={location.location_id} locationName={location.name} />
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
    </li>
  );
}
