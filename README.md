# Spot 2 Study

A browser-based study location finder that helps college students discover and compare study locations in Chico, California.

> Scope and features are defined by the Analyst's Level 2 Specification (13 user stories and a six-entity data model) and the instructor's Prototype 2 starter. See [`docs/PRD.md`](docs/PRD.md) and [`docs/TASK-LIST.md`](docs/TASK-LIST.md).

## Tech Stack

| Layer    | Technology            | Local development |
| -------- | --------------------- | ----------------- |
| Client   | React                 | Vite              |
| API      | Express (Node.js)     | Node              |
| Database | Supabase (PostgreSQL) | Supabase          |

## Repository Layout

```
Spot-2-Study/
├── client/     # React application (local development: Vite)
├── api/        # Express API (local development: Node); OpenAPI in api/openapi.yaml
├── db/         # Supabase SQL, run in number order: 01_schema, 02_seed, 03_policies
├── tests/      # cURL smoke test and sample requests
├── supabase/   # Not used; database SQL lives in db/
├── docs/       # PRD, task list, and workspace rules
├── README.md
└── .gitignore
```

## Getting Started

1. **Database:** in your Supabase project, open the SQL Editor and run `db/01_schema.sql`, `db/02_seed.sql`, then `db/03_policies.sql`. See [`api/README.md`](api/README.md#database-setup-supabase).
2. **API:** follow the setup in [`api/README.md`](api/README.md) (`api/.env` from `api/.env.example`, Node 22+).
3. **Client:** in `client/`, run `npm install` and `npm run dev`, then open `http://localhost:5173`. The client reads `API_KEY` from `api/.env`.
4. **Smoke test:** from the repository root, run `bash tests/smoke.sh` while the API is running.

## Deployment

Prototype 3 deploys the client to AWS Amplify, the API to AWS Lambda and API Gateway (Serverless Framework v3), and uses Supabase for the database. See [`docs/deployment.md`](docs/deployment.md).

## Status

In development. Progress is tracked in [`docs/TASK-LIST.md`](docs/TASK-LIST.md); features that depend on open Analyst questions, such as the Map view (US-03), aren't built yet.
