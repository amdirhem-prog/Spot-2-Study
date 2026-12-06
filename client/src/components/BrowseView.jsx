import { useState } from "react";
import LocationList from "./LocationList.jsx";
import { useLocations } from "../useLocations.js";

export default function BrowseView() {
  const [onCampusOnly, setOnCampusOnly] = useState(false);
  const { locations, loading, error } = useLocations({ on_campus: onCampusOnly ? "true" : undefined });

  return (
    <section className="view">
      <h2>Browse study locations</h2>
      <fieldset className="filters">
        <legend>Filters</legend>
        <label>
          <input
            type="checkbox"
            checked={onCampusOnly}
            onChange={(event) => setOnCampusOnly(event.target.checked)}
          />
          On-campus only
        </label>
      </fieldset>
      <LocationList
        locations={locations}
        loading={loading}
        error={error}
        emptyMessage="No study locations to show."
      />
    </section>
  );
}
