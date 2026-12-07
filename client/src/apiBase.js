// Deployed API URL (e.g. the API Gateway URL), set as VITE_API_BASE in Amplify.
// Empty locally, so requests go to /api on the Vite dev server, which proxies them to the local API.
export const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/$/, "");
