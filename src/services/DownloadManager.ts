import * as FileSystem from 'expo-file-system/legacy';
import { IDownloadJob, useDownloadStore } from '../store/downloadStore';
import { VideoMetadata, VideoStream } from '../api/IVideoProvider';

class DownloadManager {
  private activeDownloads: Record<string, FileSystem.DownloadResumable> = {};

  startDownload(metadata: VideoMetadata, stream: VideoStream) {
    const jobId = `${metadata.id}_${Date.now()}`;
    const fileUri = `${FileSystem.documentDirectory}${metadata.id}.mp4`;

    const newJob: IDownloadJob = {
      id: jobId,
      metadata,
      selectedStream: stream,
      status: 'idle',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: stream.sizeBytes || 0,
      speed: '0 KB/s',
      createdAt: Date.now(),
    };

    useDownloadStore.getState().addJob(newJob);

    const downloadResumable = FileSystem.createDownloadResumable(
      stream.directUrl,
      fileUri,
      {},
      (downloadProgress) => {
        const progress = (downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100;
        
        useDownloadStore.getState().updateJob(jobId, {
          progress,
          downloadedBytes: downloadProgress.totalBytesWritten,
          totalBytes: downloadProgress.totalBytesExpectedToWrite,
          status: 'downloading',
        });
      }
    );

    this.activeDownloads[jobId] = downloadResumable;
    this.resumeDownload(jobId);
  }

  async pauseDownload(jobId: string) {
    const download = this.activeDownloads[jobId];
    if (download) {
      await download.pauseAsync();
      useDownloadStore.getState().updateJob(jobId, { status: 'paused' });
    }
  }

  async resumeDownload(jobId: string) {
    const download = this.activeDownloads[jobId];
    if (download) {
      try {
        useDownloadStore.getState().updateJob(jobId, { status: 'downloading' });
        const result = await download.resumeAsync();
        if (result) {
          useDownloadStore.getState().updateJob(jobId, { status: 'completed', localUri: result.uri });
          delete this.activeDownloads[jobId];
        }
      } catch (e: any) {
        useDownloadStore.getState().updateJob(jobId, { status: 'error', errorMessage: e.message });
      }
    }
  }

  async cancelDownload(jobId: string) {
    const download = this.activeDownloads[jobId];
    if (download) {
      try {
        await download.cancelAsync();
      } catch (e) {
        console.error("Cancellation error:", e);
      }
      delete this.activeDownloads[jobId];
    }
    useDownloadStore.getState().removeJob(jobId);
  }
}

export const downloadManager = new DownloadManager();
