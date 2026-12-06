// Calls the Spot 2 Study API through the Vite proxy (see vite.config.js).
export async function fetchLocations(filters = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") params.set(key, String(value));
  }
  const query = params.toString();
  const response = await fetch(`/api/locations${query ? `?${query}` : ""}`);
  if (!response.ok) throw new Error(`Could not load study locations (${response.status})`);
  return response.json();
}
