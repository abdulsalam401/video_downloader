import { IProvider, VideoMetadata, VideoFormat } from '../../types/provider.interface';
import { BACKEND_URL, BACKEND_CONFIGURED } from '../../config/apiKeys';

/**
 * UniversalSocialProvider
 * ───────────────────────
 * Calls your self-hosted yt-dlp backend (free on Render.com) to extract
 * real video download URLs from any supported platform:
 *
 *   YouTube · TikTok · Instagram · Facebook · Twitter/X
 *   Vimeo · Dailymotion · Reddit · Twitch clips · and 1000+ more
 *
 * Backend source: backend/app.py
 * Deploy guide:   backend/README.md
 */
export class UniversalSocialProvider implements IProvider {
  name = 'UniversalSocialProvider';

  patterns = [
    // YouTube
    /youtube\.com\/watch/i,
    /youtu\.be\//i,
    /youtube\.com\/shorts\//i,
    /m\.youtube\.com\/watch/i,

    // TikTok
    /tiktok\.com\/@.+\/video\//i,
    /vm\.tiktok\.com\//i,
    /vt\.tiktok\.com\//i,
    /tiktok\.com\/t\//i,

    // Instagram
    /instagram\.com\/(p|reel|reels|stories|tv)\//i,
    /instagr\.am\//i,

    // Facebook (broad — matches all fb video links)
    /facebook\.com\//i,
    /fb\.watch\//i,
    /fb\.com\//i,

    // Twitter / X
    /twitter\.com\/.+\/status\//i,
    /x\.com\/.+\/status\//i,

    // Other popular platforms
    /vimeo\.com\/\d/i,
    /dailymotion\.com\/video\//i,
    /reddit\.com\/r\/.+\/comments\//i,
    /twitch\.tv\/.+\/clip\//i,
  ];

  canHandle(url: string): boolean {
    return this.patterns.some(p => p.test(url));
  }

  async fetchMetadata(url: string): Promise<VideoMetadata> {
    if (!BACKEND_CONFIGURED) {
      throw new Error(
        'Backend not configured yet.\n\n' +
        '1. Deploy the backend folder to Render.com (free)\n' +
        '2. Open src/config/apiKeys.ts\n' +
        '3. Set BACKEND_URL to your Render.com service URL\n\n' +
        'See backend/README.md for step-by-step instructions.'
      );
    }

    // Wake up the backend (Render free tier sleeps after inactivity)
    // The actual /api/info call below will also work if already awake.
    const apiUrl = `${BACKEND_URL}/api/info?url=${encodeURIComponent(url)}`;

    let response: Response;
    try {
      response = await fetch(apiUrl, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
      });
    } catch (networkError: any) {
      throw new Error(
        `Cannot reach backend at ${BACKEND_URL}.\n` +
        'Check your internet connection or verify the backend URL in src/config/apiKeys.ts.\n\n' +
        `Detail: ${networkError?.message ?? networkError}`
      );
    }

    const data = await response.json().catch(() => ({ success: false, error: 'Invalid JSON response' }));

    if (!response.ok || !data.success) {
      throw new Error(data.error ?? `Backend returned HTTP ${response.status}`);
    }

    const formats: VideoFormat[] = (data.formats ?? []).map((f: any) => ({
      quality: f.quality ?? 'Unknown',
      url: f.url,
      mimeType: f.mimeType ?? 'video/mp4',
      size: f.size ?? undefined,
    }));

    if (formats.length === 0) {
      throw new Error('No downloadable streams found. The content may be private or geo-restricted.');
    }

    return {
      title: data.title ?? 'Video',
      duration: data.duration ?? 0,
      thumbnailUrl: data.thumbnail ?? undefined,
      description: data.uploader ? `by ${data.uploader}` : undefined,
      formats,
    };
  }
}
