import "dotenv/config";
import { createApp } from "./app.js";

// Local server. The deployed API uses lambda.js instead.
const PORT = process.env.PORT || 3001;
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("[config] Missing API_KEY in env");
  process.exit(1);
}

createApp({ apiKey: API_KEY }).listen(PORT, "127.0.0.1", () => {
  console.log(`[api] listening on http://localhost:${PORT}`);
});
