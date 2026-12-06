import { createContext, useCallback, useContext, useMemo, useState } from "react";

// One search term and filter selection shared by the Search and Browse views (US-12), so switching
// views keeps them. `term` is null until a search is submitted.
const FiltersContext = createContext(null);
const EMPTY = { term: null, wifi: false, onCampus: false };

export function FiltersProvider({ children }) {
  const [filters, setFilters] = useState(EMPTY);
  // Counts Clear all presses so views can also reset input that was typed but not yet submitted.
  const [clearCount, setClearCount] = useState(0);

  const update = useCallback((changes) => setFilters((current) => ({ ...current, ...changes })), []);
  const clear = useCallback(() => {
    setFilters(EMPTY);
    setClearCount((count) => count + 1);
  }, []);

  const value = useMemo(() => {
    const active = filters.term !== null || filters.wifi || filters.onCampus;
    // Query for GET /api/locations; both views send the same one so they show the same locations.
    const query = {
      q: filters.term || undefined,
      wifi: filters.wifi ? "true" : undefined,
      on_campus: filters.onCampus ? "true" : undefined,
    };
    return { ...filters, active, query, clearCount, update, clear };
  }, [filters, clearCount, update, clear]);

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters() {
  return useContext(FiltersContext);
}
