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
- `GET /api/assignments`
- `GET /api/assignments/:id`
- `POST /api/assignments`

> **Note:** The sample routes use an `assignments` table. Replace this with your core table names if different
> and update the smoke test accordingly.

### Local auth
Requests must include `x-api-key: <API_KEY>` header (see `.env`). For teaching/demo, this is a simple shared secret. The API refuses to start if `API_KEY` is not set, and it only accepts connections from this computer (`127.0.0.1`).

`API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` stay in `api/.env` on the server. Never put either value in `/client` code or in any `VITE_` environment variable, because Vite bundles those into the browser.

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

### Where to change table names
- `api/src/routes/assignments.js`
- `tests/smoke.sh`
- `api/openapi.yaml`

### Next steps
- Add more routes and validation
- Replace the sample `assignments` resource with your app’s core entities
- Wire your client to fetch from this API (no direct Supabase calls from the client)
