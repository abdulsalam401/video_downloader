import { IVideoProvider, VideoMetadata } from './IVideoProvider';

export class MockVideoProvider implements IVideoProvider {
  name = 'Mock Private Provider';

  canHandleUrl(url: string): boolean {
    // Accept valid urls starting with mock
    return url.toLowerCase().includes('mock');
  }

  async resolveVideo(url: string): Promise<VideoMetadata> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    return {
      id: "mock_" + Date.now().toString(),
      title: "Sample Authorized Video",
      description: "A private authorized video source for testing purposes.",
      sourceUrl: url,
      thumbnailUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg",
      durationSeconds: 596,
      availableStreams: [
        {
          quality: "1080p",
          sizeBytes: 158000000,
          directUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        }
      ]
    };
  }
}

export const mockProvider = new MockVideoProvider();
