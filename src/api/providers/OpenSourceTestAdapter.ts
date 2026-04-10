import { IProvider, VideoMetadata } from '../../types/provider.interface';

export class OpenSourceTestAdapter implements IProvider {
  name = 'OpenSourceTestAdapter';
  patterns = [
    /archive\.org\/details\//i,
    /mock-api\.com\//i
  ];

  canHandle(url: string): boolean {
    return this.patterns.some(pattern => pattern.test(url));
  }

  async fetchMetadata(url: string): Promise<VideoMetadata> {
    // Simulated remote API lookup
    await new Promise(resolve => setTimeout(resolve, 800));

    return {
      title: "Sample Open Source Video",
      duration: 120,
      thumbnailUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
      formats: [
        {
          quality: "1080p",
          url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          mimeType: "video/mp4"
        },
        {
          quality: "720p",
          url: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          mimeType: "video/mp4"
        }
      ]
    };
  }
}
