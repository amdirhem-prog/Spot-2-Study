# api

Express API for Spot 2 Study.

- Runtime: Node.js
- Built from the Prototype 2 starter (Express + Supabase).

## Prototype 2 — Local API (Express + Supabase)

The API is built from the instructor-provided Prototype 2 starter, a minimal starter that matches your Prototype 2 requirements:
- Local API only (no deployment)
- Supabase (service-role) backend
- OpenAPI spec
- cURL smoke test

### Prereqs
- Node 22+ (current `@supabase/supabase-js` releases need the built-in WebSocket that older Node versions lack)
- Supabase project with your schema and seed data
- Values from your Supabase project settings

### Database setup (Supabase)
In your Supabase project, open **SQL Editor** and run these files from `/db` in order:
1. `db/01_schema.sql`: creates the six Spec 2 tables and turns on row-level security with no access rules, so only the API's service-role key can read or write them. It also grants the `service_role` table access that newer Supabase projects don't give automatically.
2. `db/02_seed.sql`: adds the four categories and the Chico study locations. Safe to run again; it adds no duplicates.
3. `db/03_policies.sql`: placeholder for optional RLS policies; currently comments only.

Then copy **Project URL** and the **service_role** key from Project Settings → API into `api/.env`.

### Setup
```bash
cd api
cp .env.example .env
# fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (service role)
npm install
npm run dev
```

API will start on `http://localhost:3001`.

### Endpoints (example)
- `GET /api/health`
- `GET /api/locations?q=&wifi=&on_campus=` (Search and Browse, open to visitors)
- `POST /api/auth/register`, `POST /api/auth/sign-in`, `POST /api/auth/sign-out`, `GET /api/auth/me`

> **Note:** The starter's sample `assignments` routes and table have been replaced by the Spot 2 Study routes.
> `/api/favorites` and `/api/reviews` (editing or deleting your own review, US-13) require sign-in.

### Local auth
Requests must include `x-api-key: <API_KEY>` header (see `.env`). For teaching/demo, this is a simple shared secret. The API refuses to start if `API_KEY` is not set, and it only accepts connections from this computer (`127.0.0.1`). The deployed Lambda (`src/lambda.js`) has no `x-api-key` check: favorites and reviews still require a sign-in token, and `CORS_ORIGIN` limits which websites can call it.

`API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` stay in `api/.env` on the server. Never put either value in `/client` code or in any `VITE_` environment variable, because Vite bundles those into the browser.

### Student accounts (Supabase Auth)
Registration, sign-in and sign-out use Supabase Auth through the API. The client never calls Supabase directly.
- `POST /api/auth/register` takes `username`, `password`, and `email` and/or `phone_number`. It creates a Supabase Auth account, then a `users` row with the same UUID (`users.user_id` = Auth user id) and the `student` role. Passwords are stored only by Supabase Auth, never in the `users` table. If the `users` row can't be created, the Auth account is deleted.
- `POST /api/auth/sign-in` takes `username` and `password` and returns `access_token`, `refresh_token`, `expires_at` and the `users` profile.
- Send `Authorization: Bearer <access_token>` (plus `x-api-key`) to routes that need a signed-in student. `POST /api/auth/sign-out` ends that session.
- Routes for signed-in features (favorites, reviews) use the `requireUser` middleware in `src/middleware/requireUser.js`. It returns 401 without a valid session and sets `req.user`; routes must use `req.user.user_id`, never a `user_id` from the request body.

Supabase project settings (Authentication → Providers):
- **Email** is on by default. Accounts made through the API are confirmed automatically, so no confirmation email is sent.
- **Phone** must be turned on, with an SMS provider configured, before students who registered with only a phone number can sign in. Without it, Supabase rejects phone sign-in ("Phone logins are disabled").

### cURL smoke test
From repo root:
```bash
# Linux/Mac
export BASE_URL=http://localhost:3001
export AUTH=local-dev-key
bash tests/smoke.sh

# Windows (PowerShell)
$env:BASE_URL="http://localhost:3001"
$env:AUTH="local-dev-key"
bash tests/smoke.sh
```
The script exits non-zero on failure (good for fast grading).

### OpenAPI
See `api/openapi.yaml`. You can edit, or auto-generate later if you adopt decorators or swagger-jsdoc.

### Where routes are defined
- `api/src/routes/` (one file per resource) and `api/src/index.js` (mounting and access rules)
- `tests/smoke.sh` and `tests/requests.http`
- `api/openapi.yaml`

### Next steps
- Add more routes and validation
- Wire your client to fetch from this API (no direct Supabase calls from the client)
