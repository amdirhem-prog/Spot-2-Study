import { API_BASE } from "./apiBase.js";

// Calls the Spot 2 Study API: the Vite proxy locally (see vite.config.js), VITE_API_BASE when deployed.
export async function fetchLocations(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const query = params.toString();
  const response = await fetch(`${API_BASE}/api/locations${query ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load study locations (${response.status})`);
  return response.json();
}

// Returns null when the location does not exist.
export async function fetchLocation(locationId) {
  const response = await fetch(`${API_BASE}/api/locations/${encodeURIComponent(locationId)}`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load this study location (${response.status})`);
  return response.json();
}

// Returns { average_rating, rating_count, reviews }, or null when the location does not exist.
export async function fetchLocationReviews(locationId) {
  const response = await fetch(`${API_BASE}/api/locations/${encodeURIComponent(locationId)}/reviews`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Could not load ratings (${response.status})`);
  return response.json();
}
