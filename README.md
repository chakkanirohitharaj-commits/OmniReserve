<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your OmniReserve app

This repo contains a Vite + React frontend, Firebase Auth/Firestore integration, and an Express server that proxies Gemini requests so your API key stays on the server.

View your app in AI Studio: https://ai.studio/apps/0d10c67e-54f8-45ff-b65e-135ca4880d17

## Run locally

**Prerequisites:** Node.js 20+

1. Install dependencies:
   `npm install`
2. Create `.env.local` from `.env.example`
3. Set `GEMINI_API_KEY` in `.env.local`
4. Run the app:
   `npm run dev`

The app runs through `server.ts` in development, so the frontend and `/api/ai/*` endpoints are served from the same origin.

## Deploy

This app is ready for any Node host that can:

- run `npm install`
- run `npm run build`
- start the app with `npm run start`
- provide the `GEMINI_API_KEY` environment variable

Recommended settings for Render, Railway, Fly.io, Cloud Run, or a VPS:

- Build command: `npm install && npm run build`
- Start command: `npm run start`
- Environment variables: `GEMINI_API_KEY`

### Docker deployment

Build the image:

`docker build -t omnireserve .`

Run it:

`docker run -p 3000:3000 --env GEMINI_API_KEY=YOUR_KEY omnireserve`

### Firebase checklist after deploy

If you deploy to a new public domain, update Firebase so auth and Firestore keep working:

1. Add your deployed domain to Firebase Authentication authorized domains.
2. Confirm your Firestore rules allow the reads and writes this app performs.
3. If you use a custom domain, make sure the same deployed origin is serving the frontend and the Node API routes.

## Production notes

- Gemini requests are handled server-side through `/api/ai/*`.
- `npm run build` creates the frontend assets in `dist/`.
- `npm run start` serves the built SPA and the API from the same Express server.
