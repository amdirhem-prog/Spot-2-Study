# Spot 2 Study

A browser-based study location finder that helps college students discover and compare study locations in Chico, California.

**Live app:** [https://spot-2-study.amplify.app](https://spot-2-study.amplify.app)

## System Description

Spot 2 Study lists campus and off-campus study locations in Chico, such as libraries, coffee shops and parks. Visitors can search and browse the locations and view details and student ratings. Students who register and sign in can also write reviews and save favorites.

Scope comes from the Analyst's Specification 3 for Prototype 3. [`docs/PRD.md`](docs/PRD.md) and [`docs/TASK-LIST.md`](docs/TASK-LIST.md) still describe the Level 2 Specification.

### Implemented functionality

| Feature | Details |
| --- | --- |
| Search | A text search across name, address, description, amenities and category, with **Has Wi-Fi** and **On-campus only** filters. |
| Browse | Lists every location alphabetically, with the same filters. |
| Shared filters | The search term and filters carry over between Search and Browse. **Clear all filters** resets both. |
| Location details | Address, operating hours, noise level, Wi-Fi, amenities, description, on/off campus, open/closed status and category tags. |
| Ratings and reviews | Each location's reviews and ratings are shown, newest visit first. |
| Review submission (sign-in) | A 1–5 star rating, visit date and time, and optional comments, seating feedback and Wi-Fi feedback. |
| Edit and delete own reviews (sign-in) | **Edit** and **Delete** buttons appear on your own reviews. Delete asks for confirmation. |
| Favorites (sign-in) | Save or unsave a location from its card or detail page. The **Favorites** page lists your saved locations. |
| Sharing | **Copy link** copies the location's URL. **Share…** opens the device's share menu where the browser supports it. Shared links open the location directly. |
| Accounts | Register with a username, a password, and an email address and/or phone number. Sign in with a username and password, then sign out. After signing in, you return to the page you started from. |

## Deployed Application

- **Frontend:** [https://spot-2-study.amplify.app](https://spot-2-study.amplify.app) (AWS Amplify, built from `main` with [`amplify.yml`](amplify.yml); [`amplify.jsonc`](amplify.jsonc) serves `index.html` for direct links such as `/locations/<id>`).
- **API:** AWS Lambda behind an API Gateway HTTP API in `us-west-2`, deployed with Serverless Framework v3 from [`api/serverless.yml`](api/serverless.yml).
- **Database and authentication:** Supabase (PostgreSQL and Supabase Auth).

The deployment steps are in [`docs/deployment.md`](docs/deployment.md).

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8 |
| Backend | Node.js 22, Express 4, Zod for validation |
| Database | Supabase PostgreSQL, with row-level security on every table |
| Authentication | Supabase Auth, reached only through the API |
| Frontend hosting | AWS Amplify |
| API hosting | AWS Lambda and API Gateway (HTTP API), via `serverless-http` and Serverless Framework v3 |
| Secrets (deployed) | AWS Secrets Manager (`spot2study/prod/api`) |

## Repository Layout

```
Spot-2-Study/
├── client/         # React + Vite frontend
├── api/            # Express API; src/index.js (local), src/lambda.js (AWS Lambda), openapi.yaml
├── db/             # Supabase SQL, run in order: 01_schema, 02_seed, 03_policies
├── tests/          # cURL smoke test (smoke.sh) and sample requests
├── docs/           # PRD, task list, workspace rules, deployment guide
├── supabase/       # Not used; database SQL lives in db/
├── amplify.yml     # Amplify build settings (app root: client)
└── amplify.jsonc   # Amplify single-page-app fallback
```

## Local Setup Instructions

**Prerequisites:** Node.js 22 or later (both `api/` and `client/` require it) and a Supabase project.

1. **Database:** in the Supabase **SQL Editor**, run [`db/01_schema.sql`](db/01_schema.sql), [`db/02_seed.sql`](db/02_seed.sql), then [`db/03_policies.sql`](db/03_policies.sql). This creates the six tables and seeds 4 categories and 7 Chico study locations.
2. **Backend (Express API):**
   ```bash
   cd api
   cp .env.example .env      # then fill in the values described under Supabase Configuration
   npm install
   npm start                 # http://localhost:3001
   ```
   The local API only accepts requests from this computer. It also requires the `x-api-key` header on every request.
3. **Frontend (React + Vite):** in a second terminal:
   ```bash
   cd client
   npm install
   npm run dev               # http://localhost:5173
   ```
   The Vite dev server forwards `/api` requests to `http://localhost:3001`, adding the `x-api-key` header from `api/.env`. The key never reaches browser code. Start the API first, because `npm run dev` stops if `API_KEY` is missing.
4. **Smoke test (optional):** with the API running, run `BASE_URL=http://localhost:3001 AUTH=<your API_KEY> bash tests/smoke.sh` from the repository root. It creates test data, so run it against a local or test Supabase project only.

More API details are in [`api/README.md`](api/README.md).

## Supabase Configuration

The API is the only part of the app that talks to Supabase. It uses the service-role key, so the browser never receives a Supabase key. Never commit real values, and never put these in a `VITE_` variable: Vite copies those into browser code.

**Local backend: `api/.env`** (copy from [`api/.env.example`](api/.env.example))

| Variable | Required | Purpose |
| --- | --- | --- |
| `SUPABASE_URL` | Yes | Project URL, from Supabase **Project Settings → API**. |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service-role (secret) key, from the same page. Server-side only. |
| `API_KEY` | Yes | Any value you choose. The local API requires it in the `x-api-key` header and won't start without it. |
| `PORT` | No | Local API port (default `3001`). |
| `CORS_ORIGIN` | No | Allowed browser origins, comma-separated (default `http://localhost:5173`). |
| `SUPABASE_ANON_KEY` | No | Not used by the current code. |

**Deployed configuration**

| Where | Variable | Value |
| --- | --- | --- |
| AWS Secrets Manager secret `spot2study/prod/api` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Read at deploy time by `api/serverless.yml` and set as Lambda environment variables. |
| Serverless deploy command | `CORS_ORIGIN` | `https://spot-2-study.amplify.app` |
| Amplify environment variables | `VITE_API_BASE` | The API Gateway URL, with no trailing slash and no `/api`. Changing it requires a rebuild. |

**Supabase project settings**
- `db/01_schema.sql` turns on row-level security with no policies, so only the service-role key can read or write data. It also grants table access to `service_role`, which newer Supabase projects don't grant automatically.
- **Authentication → Providers:** Email is enabled by default. API-created accounts are confirmed automatically, so no confirmation email is sent. Phone sign-in only works if the Phone provider and an SMS provider are configured.

## Demo Instructions

Use the [live app](https://spot-2-study.amplify.app), or `http://localhost:5173` locally.

1. **Register:** click **Sign in**, then **Register**. Enter a username, a password of at least 6 characters, and an email address and/or phone number, then click **Register**. You're signed in and returned to the page you came from.
2. **Sign in:** click **Sign in**, then enter your username and password. Click **Sign out** in the header to end the session.
3. **Browse locations:** click **Browse** to see all 7 locations. Tick **Has Wi-Fi** or **On-campus only** to filter them.
4. **Search:** click **Search** and enter a term such as `library` or `coffee`, then click **Search**. The same filters apply, and **Clear all filters** resets the term and filters.
5. **View details:** click a location's name to see its hours, noise level, Wi-Fi, amenities, ratings and reviews. Use **Copy link** to share it. The link opens the location directly in a new tab.
6. **Submit a review:** while signed in, open a location's details. Under **Rate this location**, choose 1–5 stars, set the visit date and time, optionally add comments, seating feedback and Wi-Fi feedback, then click **Submit review**. Use **Edit** or **Delete** on your own review to change or remove it.
7. **Use favorites:** while signed in, click **☆ Save** on a location card or detail page; it changes to **★ Saved**. Open **Favorites** to see your saved locations, and click **★ Saved** again to remove one.

## Known Issues

These Specification 3 user stories are incomplete or not built yet:

| Status | User story |
| --- | --- |
| Not built | US-03 Map view, US-04 Recommendations, US-05 Noise-level filter (waiting on the Analyst to confirm the values), US-06 Compare two locations, US-14 Distance, US-16 Administrator updates |
| Partial | US-02 Browse doesn't list saved locations first. |
| Partial | US-12 Filters are shared between Search and Browse only, because there is no Map view. |
| Partial | US-13 Edit and delete use plain **Edit** / **Delete** buttons, not the three-dot menu the specification describes. |
| Partial | US-15 Account requirements and sign-in return behavior don't fully match Specification 3. |

Other limitations:
- **No coordinates in the schema:** `study_locations` has no `latitude` and `longitude` columns yet, although Specification 3 adds them as optional fields.
- **Open/Closed status:** this comes from the location's stored `status` field, not from its operating hours. There is no open-now filter.
- **Phone-only accounts:** they can register, but can't sign in unless Supabase's Phone provider and an SMS provider are configured.
- **No shared key on the deployed API:** the deployed API doesn't check `x-api-key`. Browser access is limited by CORS to the Amplify domain, and favorites and reviews require a Supabase sign-in token.
- **Out-of-date docs:** `docs/PRD.md` and `docs/TASK-LIST.md` still describe the Level 2 Specification. Step 2.4 of `docs/deployment.md` describes the older Amplify console rewrite rule; the app now uses `amplify.jsonc` instead.
