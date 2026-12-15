# Visitour web

## Run locally

1. Copy `.env.example` to `.env.local`.
2. Set `AGENCY_API_URL` to the reachable root URL of `agency_service`.
   With the repository Docker Compose setup, this is `http://localhost:8000`.
   Set `TRAVEL_API_URL` to the reachable root URL of `travel_service`, which is
   `http://localhost:8002` locally.
3. Install dependencies once from the `frontend` directory:

   ```bash
   npm install
   ```

4. Start both frontend previews:

   ```bash
   npm run dev
   ```

The agency portal is available at `http://localhost:3000`; the traveler
login/signup page is available at `http://localhost:3001`. Both frontends are
saved in this workspace, and rerunning `npm run dev` starts both again. Use
`npm run dev:agency` to run only the agency portal.

For Traveler authentication, set `TRAVELER_API_URL` in
`frontend/traveler/.env.local` to the reachable Traveler Service URL (locally,
`http://localhost:8001`).

The Traveler frontend also needs `TRAVEL_API_URL=http://localhost:8002` for
the shared Search page.

The agency login and signup forms call same-origin Next.js API routes, which
forward requests to `agency_service`. New agency accounts are created pending
verification; access is available after the agency is approved. A successful
login stores its one-hour access token in an HTTP-only agency session cookie.

## Deploy

Set `AGENCY_API_URL` in the hosting platform's server-side environment
variables to the publicly reachable root URL of the deployed agency service.
