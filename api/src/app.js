import express from "express";
import cors from "cors";
import { router as auth } from "./routes/auth.js";
import { router as locations } from "./routes/locations.js";
import { router as favorites } from "./routes/favorites.js";
import { router as reviews } from "./routes/reviews.js";
import { requireUser } from "./middleware/requireUser.js";

// Origins allowed to call the API from a browser: comma-separated CORS_ORIGIN, e.g. the Amplify URL.
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// apiKey: when set, every request must send it in x-api-key (local server only). The deployed
// Lambda has no shared key; favorites and reviews are protected by sign-in tokens.
export function createApp({ apiKey } = {}) {
  const app = express();

  app.use(cors({ origin: allowedOrigins }));
  app.use(express.json());

  if (apiKey) {
    app.use((req, res, next) => {
      if (req.header("x-api-key") === apiKey) return next();
      return res.status(401).json({ error: "Unauthorized: x-api-key missing or invalid" });
    });
  }

  app.get("/api/health", (req, res) => res.json({ ok: true }));

  app.use("/api/auth", auth);
  app.use("/api/locations", locations);

  // Sign-in is required for favorites and for creating, editing or deleting reviews
  // (US-09, US-10, US-13). Submitting a review (POST /api/locations/:id/reviews) applies
  // requireUser in its route.
  app.use("/api/favorites", requireUser, favorites);
  app.use("/api/reviews", requireUser, reviews);

  // 404
  app.use((req, res) => res.status(404).json({ error: "Not Found" }));

  // error handler
  app.use((err, req, res, next) => {
    // Request errors raised by Express itself (malformed URL encoding, invalid JSON body) keep their 4xx status.
    if (err.status >= 400 && err.status < 500) return res.status(err.status).json({ error: "Bad request" });
    console.error(err);
    res.status(500).json({ error: "Server error" });
  });

  return app;
}
