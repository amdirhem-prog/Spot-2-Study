import FilterControls from "./FilterControls.jsx";
import LocationList from "./LocationList.jsx";
import { useFilters } from "../filters.jsx";
import { useLocations } from "../useLocations.js";

export default function BrowseView() {
  const { active, query } = useFilters();
  const { locations, loading, error } = useLocations(query);

  return (
    <section className="view">
      <h2>Browse study locations</h2>
      <FilterControls />
      <LocationList
        locations={locations}
        loading={loading}
        error={error}
        emptyMessage={active ? "No study locations match your filters." : "No study locations to show."}
      />
    </section>
  );
}
