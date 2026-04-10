import { IProvider, VideoMetadata } from '../../types/provider.interface';

export class DirectUrlProvider implements IProvider {
  name = 'DirectUrlProvider';
  patterns = [
    /\.mp4($|\?)/i,
    /\.m3u8($|\?)/i,
    /\.webm($|\?)/i,
    /\.mkv($|\?)/i,
    /\.mov($|\?)/i,
    /\/direct\/.*/i,
  ];

  canHandle(url: string): boolean {
    return this.patterns.some(pattern => pattern.test(url));
  }

  async fetchMetadata(url: string): Promise<VideoMetadata> {
    const urlObj = new URL(url);
    const rawName = urlObj.pathname.split('/').pop() || 'video';
    const fileName = decodeURIComponent(rawName).replace(/\.[^/.]+$/, ''); // strip extension

    // Try to infer mime type from extension
    const ext = rawName.split('.').pop()?.toLowerCase() || 'mp4';
    const mimeMap: Record<string, string> = {
      mp4: 'video/mp4',
      webm: 'video/webm',
      mkv: 'video/x-matroska',
      mov: 'video/quicktime',
      m3u8: 'application/x-mpegURL',
    };

    return {
      title: fileName,
      duration: 0,
      directUrl: url,
      formats: [
        {
          quality: 'Original',
          url: url,
          mimeType: mimeMap[ext] ?? 'video/mp4',
        },
      ],
    };
  }
}
