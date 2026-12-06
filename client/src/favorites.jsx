import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiErrorMessage, requestJson, useAuth } from "./auth.jsx";

// The signed-in student's favorites (US-10), loaded from the API whenever the session changes.
const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { session, clearSession } = useAuth();
  const token = session?.access_token;
  const [state, setState] = useState({ token: null, favorites: undefined, error: "" });

  useEffect(() => {
    if (!token) return undefined;
    let cancelled = false;
    requestJson("GET", "/api/favorites", undefined, token)
      .then(({ response, data }) => {
        if (cancelled) return;
        if (response.status === 401) return clearSession();
        if (!response.ok) {
          setState({ token, favorites: [], error: apiErrorMessage(data, `Could not load favorites (${response.status})`) });
        } else setState({ token, favorites: data, error: "" });
      })
      .catch(() => !cancelled && setState({ token, favorites: [], error: "Could not load favorites." }));
    return () => {
      cancelled = true;
    };
  }, [token, clearSession]);

  // Favorites loaded for an earlier session are never shown after signing out or switching accounts.
  const current = token && state.token === token ? state : { favorites: undefined, error: "" };

  const isSaved = useCallback(
    (locationId) => Boolean(current.favorites?.some((favorite) => favorite.location_id === locationId)),
    [current.favorites]
  );

  // Saves or removes a location; throws an Error with a message to show when the API refuses.
  const toggle = useCallback(
    async (locationId) => {
      const saved = isSaved(locationId);
      const { response, data } = saved
        ? await requestJson("DELETE", `/api/favorites/${encodeURIComponent(locationId)}`, undefined, token)
        : await requestJson("POST", "/api/favorites", { location_id: locationId }, token);
      if (response.status === 401) {
        clearSession();
        throw new Error("Your session has expired. Sign in again to save favorites.");
      }
      if (!response.ok) throw new Error(apiErrorMessage(data, `Could not update favorites (${response.status})`));
      setState((prev) => {
        if (prev.token !== token) return prev;
        const others = (prev.favorites ?? []).filter((favorite) => favorite.location_id !== locationId);
        return { ...prev, favorites: saved ? others : [data, ...others] };
      });
    },
    [isSaved, token, clearSession]
  );

  return (
    <FavoritesContext.Provider value={{ favorites: current.favorites, error: current.error, isSaved, toggle }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  return useContext(FavoritesContext);
}
