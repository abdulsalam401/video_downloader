import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { IDownloadJob, useDownloadStore } from '../store/downloadStore';
import { VideoMetadata, VideoFormat } from '../types/provider.interface';

class DownloadManager {
  private activeDownloads: Record<string, FileSystem.DownloadResumable> = {};
  private startTimes: Record<string, number> = {};
  private lastBytes: Record<string, number> = {};

  startDownload(metadata: VideoMetadata, stream: VideoFormat) {
    const jobId = `${Date.now()}`;
    // Use title-based filename, sanitize special chars
    const safeName = metadata.title.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 60);
    const ext = stream.mimeType?.includes('webm') ? 'webm' : 'mp4';
    const fileUri = `${FileSystem.documentDirectory}${safeName}_${jobId}.${ext}`;

    const newJob: IDownloadJob = {
      id: jobId,
      metadata,
      selectedStream: stream,
      status: 'idle',
      progress: 0,
      downloadedBytes: 0,
      totalBytes: stream.size || 0,
      speed: '0 KB/s',
      createdAt: Date.now(),
    };

    useDownloadStore.getState().addJob(newJob);
    this.startTimes[jobId] = Date.now();
    this.lastBytes[jobId] = 0;

    const downloadResumable = FileSystem.createDownloadResumable(
      stream.url,
      fileUri,
      {},
      (downloadProgress) => {
        const { totalBytesWritten, totalBytesExpectedToWrite } = downloadProgress;

        // Handle servers that don't report content-length (returns -1)
        const hasKnownTotal = totalBytesExpectedToWrite > 0;
        const progress = hasKnownTotal
          ? (totalBytesWritten / totalBytesExpectedToWrite) * 100
          : -1; // -1 signals indeterminate progress

        // Calculate download speed (bytes/sec → human readable)
        const now = Date.now();
        const elapsed = (now - (this.startTimes[jobId] || now)) / 1000;
        const speed = elapsed > 0
          ? this.formatSpeed(totalBytesWritten / elapsed)
          : '0 KB/s';
        this.lastBytes[jobId] = totalBytesWritten;

        useDownloadStore.getState().updateJob(jobId, {
          progress: Math.max(0, progress),
          downloadedBytes: totalBytesWritten,
          totalBytes: hasKnownTotal ? totalBytesExpectedToWrite : 0,
          speed,
          status: 'downloading',
        });
      }
    );

    this.activeDownloads[jobId] = downloadResumable;
    this._startResumable(jobId, fileUri);

    return jobId;
  }

  private async _startResumable(jobId: string, fileUri: string) {
    const download = this.activeDownloads[jobId];
    if (!download) return;

    try {
      useDownloadStore.getState().updateJob(jobId, { status: 'downloading' });
      const result = await download.downloadAsync();

      if (result) {
        useDownloadStore.getState().updateJob(jobId, {
          status: 'completed',
          localUri: result.uri,
          progress: 100,
        });
        delete this.activeDownloads[jobId];
        delete this.startTimes[jobId];
        delete this.lastBytes[jobId];

        // Save to device's public media gallery
        try {
          const { status } = await MediaLibrary.requestPermissionsAsync(true);
          if (status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(result.uri);
          }
        } catch (storageError) {
          console.error('Failed to save to gallery:', storageError);
        }
      }
    } catch (e: any) {
      console.error('Download failed:', e);
      useDownloadStore.getState().updateJob(jobId, {
        status: 'error',
        errorMessage: e?.message ?? 'Unknown download error',
      });
      delete this.activeDownloads[jobId];
      delete this.startTimes[jobId];
    }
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
    if (!download) return;

    const job = useDownloadStore.getState().jobs[jobId];
    if (!job) return;

    const fileUri = job.localUri ?? `${FileSystem.documentDirectory}${jobId}.mp4`;

    try {
      useDownloadStore.getState().updateJob(jobId, { status: 'downloading' });
      const result = await download.resumeAsync();
      if (result) {
        useDownloadStore.getState().updateJob(jobId, {
          status: 'completed',
          localUri: result.uri,
          progress: 100,
        });
        delete this.activeDownloads[jobId];
        try {
          const { status } = await MediaLibrary.requestPermissionsAsync(true);
          if (status === 'granted') {
            await MediaLibrary.saveToLibraryAsync(result.uri);
          }
        } catch (storageError) {
          console.error('Failed to save to gallery:', storageError);
        }
      }
    } catch (e: any) {
      useDownloadStore.getState().updateJob(jobId, {
        status: 'error',
        errorMessage: e?.message ?? 'Resume failed',
      });
    }
  }

  async cancelDownload(jobId: string) {
    const download = this.activeDownloads[jobId];
    if (download) {
      try {
        await download.cancelAsync();
      } catch (e) {
        console.error('Cancellation error:', e);
      }
      delete this.activeDownloads[jobId];
      delete this.startTimes[jobId];
      delete this.lastBytes[jobId];
    }
    useDownloadStore.getState().removeJob(jobId);
  }

  private formatSpeed(bytesPerSec: number): string {
    if (bytesPerSec < 1024) return `${Math.round(bytesPerSec)} B/s`;
    if (bytesPerSec < 1024 * 1024) return `${(bytesPerSec / 1024).toFixed(1)} KB/s`;
    return `${(bytesPerSec / (1024 * 1024)).toFixed(2)} MB/s`;
  }
}

export const downloadManager = new DownloadManager();
