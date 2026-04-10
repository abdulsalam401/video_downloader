export interface DownloadResult {
  success: boolean;
  filePath?: string;
  size?: number;
  error?: string;
}

export interface VideoFormat {
  quality: string;
  url: string;
  size?: number;
  mimeType: string;
}

export interface VideoMetadata {
  title: string;
  duration: number;
  description?: string;
  thumbnailUrl?: string;
  directUrl?: string;
  formats?: VideoFormat[];
}

export interface DownloadOptions {
  quality?: string;
  background?: boolean;
}

export interface IProvider {
  readonly name: string;
  readonly patterns: RegExp[];
  
  canHandle(url: string): boolean;
  fetchMetadata(url: string): Promise<VideoMetadata>;
  download?(url: string, options?: DownloadOptions): Promise<DownloadResult>;
}
