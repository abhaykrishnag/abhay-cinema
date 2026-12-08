# Abhay — Cinema Archive

A personal movie archive UI prototype built with React + Vite.

## Run locally

1. Install Node.js (18+).
2. Extract this folder.
3. Open a terminal in the project folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local URL printed by Vite.

Run the API separately:

```bash
cd server
npm install
copy .env.example .env
npm run create-owner
npm run dev
```

Set the real MongoDB Atlas URI and owner credentials in `server/.env`. Never commit that file. The frontend reads `VITE_API_URL` from the root `.env` file and defaults to `http://localhost:5000/api`.

## Current prototype features

- Home page with latest watched film hero
- Watched and Re-watched labels
- Movie cards with ratings, reviews and viewing dates
- Genre/status filters and title search
- Random film picker
- Custom-list showcase
- Anonymous suggestion form UI
- Inline owner/editing mode with an add-movie modal

## Important implementation notes

The application now persists movies, viewing history, custom lists, owner sessions, and private suggestions through the Express/MongoDB API. The owner account is the only account permitted to mutate archive data. Visitors can browse public content and submit anonymous suggestions.

## Deployment configuration

### Vercel frontend

- Root directory: project root (`.`)
- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_URL=https://<your-render-service>/api`

The root `vercel.json` provides the SPA fallback needed for direct page refreshes. Do not add MongoDB, owner-password, or session-secret variables to Vercel.

### Render backend

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Health check path: `/api/health`

Configure these environment variables on Render without committing their values: `NODE_ENV=production`, `MONGODB_URI`, `FRONTEND_ORIGIN`, `SESSION_SECRET`, `TRUST_PROXY=true`, `OWNER_EMAIL`, and `OWNER_PASSWORD`. Render supplies `PORT`; the server reads it automatically. `FRONTEND_ORIGIN` must be the exact Vercel origin, or a comma-separated list of approved Vercel/custom-domain origins. Do not use `*` with credentialed cookies.

Use HTTPS in production so the secure cross-site owner cookie is accepted. MongoDB Atlas must allow the backend host to connect. Run `npm run create-owner` exactly once when provisioning the owner account; do not run it as part of every deployment.
