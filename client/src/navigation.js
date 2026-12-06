import { useEffect, useState } from "react";

// Minimal client-side routing so each location detail view has its own URL (US-07, US-11).
export function navigate(path, state = null, { replace = false } = {}) {
  if (replace) window.history.replaceState(state, "", path);
  else window.history.pushState(state, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}

export function usePath() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => {
    const update = () => setPath(window.location.pathname);
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, []);
  return path;
}

export function locationPath(locationId) {
  return `/locations/${encodeURIComponent(locationId)}`;
}

export function locationIdFromPath(path) {
  const match = path.match(/^\/locations\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}
