import { useState } from "react";
import FilterControls from "./FilterControls.jsx";
import LocationList from "./LocationList.jsx";
import { useFilters } from "../filters.jsx";
import { useLocations } from "../useLocations.js";

export default function SearchView() {
  const { term, active, query, clearCount, update } = useFilters();
  const [draft, setDraft] = useState(term ?? "");
  const [shown, setShown] = useState({ term, clearCount });
  // Keep the input in step when the shared term changes or Clear all filters is pressed in either view.
  if (term !== shown.term || clearCount !== shown.clearCount) {
    setShown({ term, clearCount });
    setDraft(term ?? "");
  }

  const { locations, loading, error } = useLocations(active ? query : null);

  function handleSubmit(event) {
    event.preventDefault();
    update({ term: draft.trim() });
  }

  return (
    <section className="view">
      <h2>Search study locations</h2>
      <form className="search-form" role="search" onSubmit={handleSubmit}>
        <input
          type="search"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Name, address, amenity, or category"
          aria-label="Search term"
          maxLength={100}
        />
        <button type="submit">Search</button>
      </form>
      <FilterControls />
      {!active ? (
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
