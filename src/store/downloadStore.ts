import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VideoMetadata, VideoFormat } from '../types/provider.interface';

export type DownloadStatus = 'idle' | 'fetching_metadata' | 'downloading' | 'paused' | 'completed' | 'error';

export interface IDownloadJob {
  id: string;
  metadata: VideoMetadata;
  selectedStream: VideoFormat;
  status: DownloadStatus;
  progress: number;
  downloadedBytes: number;
  totalBytes: number;
  speed: string;
  localUri?: string;
  errorMessage?: string;
  createdAt: number;
}

interface DownloadState {
  jobs: Record<string, IDownloadJob>;
  addJob: (job: IDownloadJob) => void;
  updateJob: (id: string, updates: Partial<IDownloadJob>) => void;
  removeJob: (id: string) => void;
}

export const useDownloadStore = create<DownloadState>()(
  persist(
    (set, get) => ({
      jobs: {},
      addJob: (job) => set((state) => ({ jobs: { ...state.jobs, [job.id]: job } })),
      updateJob: (id, updates) =>
        set((state) => {
          const current = state.jobs[id];
          if (!current) return state;
          return { jobs: { ...state.jobs, [id]: { ...current, ...updates } } };
        }),
      removeJob: (id) =>
        set((state) => {
          const newJobs = { ...state.jobs };
          delete newJobs[id];
          return { jobs: newJobs };
        }),
    }),
    {
      name: 'video-downloader-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
