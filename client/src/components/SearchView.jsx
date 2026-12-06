import { useState } from "react";
import LocationList from "./LocationList.jsx";
import { useLocations } from "../useLocations.js";

export default function SearchView() {
  const [term, setTerm] = useState("");
  const [submittedTerm, setSubmittedTerm] = useState(null);
  const [wifiOnly, setWifiOnly] = useState(false);

  const filters =
    submittedTerm === null ? null : { q: submittedTerm, wifi: wifiOnly ? "true" : undefined };
  const { locations, loading, error } = useLocations(filters);

  function handleSubmit(event) {
    event.preventDefault();
    setSubmittedTerm(term.trim());
  }

  return (
    <section className="view">
      <h2>Search study locations</h2>
      <form className="search-form" role="search" onSubmit={handleSubmit}>
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Name, address, amenity, or category"
          aria-label="Search term"
          maxLength={100}
        />
        <button type="submit">Search</button>
      </form>
      <fieldset className="filters">
        <legend>Filters</legend>
        <label>
          <input type="checkbox" checked={wifiOnly} onChange={(event) => setWifiOnly(event.target.checked)} />
          Has Wi-Fi
        </label>
      </fieldset>
      {submittedTerm === null ? (
        <p className="message">Enter a search term and select Search.</p>
      ) : (
        <LocationList
          locations={locations}
          loading={loading}
          error={error}
          emptyMessage="No study locations match your search."
        />
      )}
    </section>
  );
}
