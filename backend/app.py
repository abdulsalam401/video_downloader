import os
import re
import yt_dlp
from flask import Flask, request, jsonify

app = Flask(__name__)

# ── Helpers ──────────────────────────────────────────────────────────────────

def _quality_rank(quality_str: str) -> int:
    """Return a numeric sort key from a quality label like '1080p60'."""
    m = re.search(r'(\d+)', str(quality_str))
    return int(m.group(1)) if m else 0


def _get_thumbnail(info: dict) -> str | None:
    thumbs = info.get('thumbnails') or []
    if thumbs:
        return thumbs[-1].get('url')
    return info.get('thumbnail')


# ── Routes ───────────────────────────────────────────────────────────────────

@app.route('/health')
def health():
    """Health check — also useful to wake up the Render.com free instance."""
    return jsonify({'status': 'ok', 'service': 'video-downloader-api'})


@app.route('/api/info')
def get_video_info():
    """
    Extract video metadata and download URLs for any supported platform.

    Query params:
        url (required) — the video page URL

    Returns:
        {
          success: bool,
          title: str,
          duration: int,       # seconds
          thumbnail: str|null,
          uploader: str|null,
          formats: [
            { quality, url, mimeType, size, fps }
          ]
        }
    """
    url = request.args.get('url', '').strip()
    if not url:
        return jsonify({'success': False, 'error': 'url parameter is required'}), 400

    ydl_opts = {
        'quiet': True,
        'no_warnings': True,
        # Don't actually download — we only want the info dict
        'skip_download': True,
        # Prefer merged video+audio formats
        'format': 'bestvideo+bestaudio/best',
        # Be a "real" browser to avoid bot blocks
        'http_headers': {
            'User-Agent': (
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) '
                'AppleWebKit/537.36 (KHTML, like Gecko) '
                'Chrome/124.0.0.0 Safari/537.36'
            )
        },
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(url, download=False)

        raw_formats = info.get('formats') or []
        formats = []
        seen_qualities = set()

        for f in raw_formats:
            # Skip audio-only streams (no video codec)
            vcodec = f.get('vcodec', '')
            if not vcodec or vcodec == 'none':
                continue

            stream_url = f.get('url')
            if not stream_url:
                continue

            # Quality label: prefer format_note, fall back to height
            quality = (
                f.get('format_note')
                or (f'{f["height"]}p' if f.get('height') else None)
                or f.get('resolution')
                or 'Unknown'
            )

            # Deduplicate by quality label
            if quality in seen_qualities:
                continue
            seen_qualities.add(quality)

            ext = f.get('ext', 'mp4')
            mime = f'video/{ext}' if ext != 'webm' else 'video/webm'

            formats.append({
                'quality': quality,
                'url': stream_url,
                'mimeType': mime,
                'size': f.get('filesize') or f.get('filesize_approx'),
                'fps': f.get('fps'),
            })

        # Sort best quality first
        formats.sort(key=lambda f: _quality_rank(f['quality']), reverse=True)

        # If yt-dlp merged audio+video into one format, it may have no
        # separate streams — fallback to the single "best" format url
        if not formats and info.get('url'):
            formats.append({
                'quality': info.get('format_note', 'Best'),
                'url': info['url'],
                'mimeType': f"video/{info.get('ext', 'mp4')}",
                'size': info.get('filesize'),
                'fps': info.get('fps'),
            })

        if not formats:
            return jsonify({
                'success': False,
                'error': 'No downloadable video streams found. '
                         'The content may be private or geo-restricted.'
            }), 404

        return jsonify({
            'success': True,
            'title': info.get('title', 'Unknown Video'),
            'duration': info.get('duration') or 0,
            'thumbnail': _get_thumbnail(info),
            'uploader': info.get('uploader') or info.get('channel'),
            'formats': formats,
        })

    except yt_dlp.utils.DownloadError as e:
        msg = str(e)
        # Make error messages readable — strip the yt-dlp log prefix
        msg = re.sub(r'^ERROR:\s*', '', msg, flags=re.IGNORECASE)
        return jsonify({'success': False, 'error': msg}), 400

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


# ── Entry point ───────────────────────────────────────────────────────────────

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
