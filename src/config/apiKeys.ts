/**
 * Backend Configuration
 * ─────────────────────
 * Point this at YOUR free Render.com backend.
 *
 * HOW TO DEPLOY THE FREE BACKEND (one-time setup, ~5 minutes):
 * ──────────────────────────────────────────────────────────────
 * 1. Push this entire project to GitHub (the `backend/` folder is included)
 * 2. Go to https://render.com  →  sign up FREE with your GitHub account
 * 3. Click "New +" → "Web Service" → connect your GitHub repo
 * 4. Render auto-detects backend/render.yaml — click "Create Web Service"
 * 5. Wait ~2 minutes for the first build to finish
 * 6. Copy your service URL (e.g. https://video-downloader-api.onrender.com)
 * 7. Paste it below as BACKEND_URL  (no trailing slash)
 *
 * Cost: $0.00  — Render free tier, no credit card required.
 *
 * NOTE: Free tier sleeps after 15 min of inactivity.
 *       The first request after sleep takes ~30 seconds.
 *       All subsequent requests are fast.
 * ──────────────────────────────────────────────────────────────
 */

// ← Paste your Render.com URL here after deploying
export const BACKEND_URL = 'https://your-service-name.onrender.com';

// Automatically true once a real URL is set
export const BACKEND_CONFIGURED: boolean =
  !BACKEND_URL.includes('your-service-name') && BACKEND_URL.startsWith('https://');
