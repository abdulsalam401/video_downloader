# Video Downloader Backend

A free yt-dlp API that powers the Video Downloader app.
Supports **YouTube, TikTok, Instagram, Facebook, Twitter/X, Vimeo** and 1000+ more sites.

## Deploy for Free on Render.com (5 minutes, no credit card)

### Step 1 — Push to GitHub

Make sure this entire project (including the `backend/` folder) is on GitHub.

```bash
git add .
git commit -m "add backend"
git push
```

### Step 2 — Create a Render.com account

Go to **https://render.com** and sign up with your GitHub account. It's free.

### Step 3 — Create a new Web Service

1. Click **"New +"** → **"Web Service"**
2. Connect your GitHub repo
3. Render will auto-detect `backend/render.yaml`
4. Set the **Root Directory** to `backend`
5. Click **"Create Web Service"**

### Step 4 — Wait for the build (~2 minutes)

Render will install yt-dlp and Flask automatically.

### Step 5 — Copy your URL

Your service URL will look like:
```
https://video-downloader-api.onrender.com
```

### Step 6 — Update the app

Open `src/config/apiKeys.ts` and set:

```ts
export const BACKEND_URL = 'https://video-downloader-api.onrender.com';
```

That's it! No credit card. No paid subscription. $0/month.

---

## Important Notes

- **Free tier sleeps** after 15 minutes of inactivity. The first request after a sleep takes ~30 seconds to wake up. All subsequent requests are fast.
- **To prevent sleeping**: Make a request to `https://your-url.onrender.com/health` periodically (e.g. using UptimeRobot — also free).
- **yt-dlp is actively maintained** and works with YouTube, TikTok, Instagram, Facebook, Twitter, Vimeo, Dailymotion, Reddit, Twitch clips, and 1000+ sites.

## API Reference

### `GET /health`
Health check. Use this to wake up the service before making real requests.

```
200 OK
{ "status": "ok", "service": "video-downloader-api" }
```

### `GET /api/info?url=VIDEO_URL`
Extract video metadata and download URLs.

**Response:**
```json
{
  "success": true,
  "title": "Video Title",
  "duration": 120,
  "thumbnail": "https://...",
  "uploader": "Channel Name",
  "formats": [
    {
      "quality": "1080p",
      "url": "https://direct-mp4-url...",
      "mimeType": "video/mp4",
      "size": 52428800,
      "fps": 30
    }
  ]
}
```

## Local Development

```bash
cd backend
pip install -r requirements.txt
python app.py
# → Running on http://localhost:5000
```

Test it:
```bash
curl "http://localhost:5000/api/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"
```
