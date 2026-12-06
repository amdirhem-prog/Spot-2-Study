
import "dotenv/config";
import express from "express";
import cors from "cors";
import { router as auth } from "./routes/auth.js";
import { router as locations } from "./routes/locations.js";
import { router as favorites } from "./routes/favorites.js";
import { requireUser } from "./middleware/requireUser.js";

const app = express();
const PORT = process.env.PORT || 3001;
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("[config] Missing API_KEY in env");
  process.exit(1);
}

app.use(cors());
app.use(express.json());

// Simple API key guard for local dev
app.use((req, res, next) => {
  const key = req.header("x-api-key");
  if (key === API_KEY) return next();
  return res.status(401).json({ error: "Unauthorized: x-api-key missing or invalid" });
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", auth);
app.use("/api/locations", locations);

// Sign-in is required for favorites and for creating, editing or deleting reviews
// (US-09, US-10, US-13). Submitting a review (POST /api/locations/:id/reviews) applies
// requireUser in its route; review edit/delete routes come behind the /api/reviews guard.
app.use("/api/favorites", requireUser, favorites);
app.use("/api/reviews", (req, res, next) => (req.method === "GET" ? next() : requireUser(req, res, next)));

// 404
app.use((req, res) => res.status(404).json({ error: "Not Found" }));

// error handler
app.use((err, req, res, next) => {
  // Request errors raised by Express itself (malformed URL encoding, invalid JSON body) keep their 4xx status.
  if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "Bad request" });
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`[api] listening on http://localhost:${PORT}`);
});
