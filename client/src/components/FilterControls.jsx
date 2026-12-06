import { useFilters } from "../filters.jsx";

// The shared filter controls shown in both Search and Browse (US-12).
export default function FilterControls() {
  const { term, wifi, onCampus, active, update, clear } = useFilters();

  return (
    <fieldset className="filters">
      <legend>Filters</legend>
      {term && (
        <span className="filter-term">
          Search term: <strong>{term}</strong>
        </span>
      )}
      <label>
        <input type="checkbox" checked={wifi} onChange={(event) => update({ wifi: event.target.checked })} />
        Has Wi-Fi
      </label>
      <label>
        <input
          type="checkbox"
          checked={onCampus}
          onChange={(event) => update({ onCampus: event.target.checked })}
        />
        On-campus only
      </label>
      <button type="button" className="link-button" onClick={clear} disabled={!active}>
        Clear all filters
      </button>
    </fieldset>
  );
}
