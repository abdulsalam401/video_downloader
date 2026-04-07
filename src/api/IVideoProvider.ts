export interface VideoStream {
  quality: string;
  directUrl: string;
  sizeBytes?: number;
}

export interface VideoMetadata {
  id: string;
  title: string;
  description?: string;
  sourceUrl: string;
  thumbnailUrl?: string;
  durationSeconds?: number;
  availableStreams: VideoStream[];
}

export interface IVideoProvider {
  name: string;
  canHandleUrl(url: string): boolean;
  resolveVideo(url: string): Promise<VideoMetadata>;
}
