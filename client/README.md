# client

React application for Spot 2 Study.

- Local development: Vite
- Views: Search (US-01) and Browse (US-02), both using `GET /api/locations`

## Run locally
Start the API first (see `api/README.md`), then:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## How the client reaches the API
The browser calls `/api/...` on the Vite dev server, which forwards the request to the Express API (`http://localhost:3001` by default) and adds the `x-api-key` header itself. The key is read from `api/.env` by `vite.config.js`, so it stays on your computer's dev server and is never bundled into browser code.

- Never put `API_KEY` or `SUPABASE_SERVICE_ROLE_KEY` in client code or in a `VITE_`-prefixed variable. Vite bundles `VITE_` variables into the browser.
- The client never calls Supabase directly.
- Optional overrides: `API_KEY` and `API_URL` environment variables when starting `npm run dev`.
