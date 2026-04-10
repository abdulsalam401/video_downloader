import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { List, ProgressBar, Text, IconButton, useTheme, Chip } from 'react-native-paper';
import { useDownloadStore, IDownloadJob, DownloadStatus } from '../../store/downloadStore';
import { downloadManager } from '../../services/DownloadManager';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const STATUS_COLORS: Partial<Record<DownloadStatus, string>> = {
  downloading: '#4caf50',
  paused: '#ff9800',
  completed: '#2196f3',
  error: '#f44336',
};

const STATUS_ICONS: Partial<Record<DownloadStatus, string>> = {
  downloading: 'download-circle',
  paused: 'pause-circle',
  completed: 'check-circle',
  error: 'alert-circle',
  idle: 'clock-outline',
  fetching_metadata: 'magnify',
};

export default function DownloadsScreen() {
  const jobsMap = useDownloadStore((state) => state.jobs);
  const jobs = React.useMemo(
    () => Object.values(jobsMap).sort((a, b) => b.createdAt - a.createdAt),
    [jobsMap]
  );
  const theme = useTheme();

  const renderItem = ({ item }: { item: IDownloadJob }) => {
    const isDownloading = item.status === 'downloading';
    const isPaused = item.status === 'paused';
    const isCompleted = item.status === 'completed';
    const isError = item.status === 'error';

    const statusColor = STATUS_COLORS[item.status] ?? theme.colors.onSurfaceVariant;
    const statusIcon = STATUS_ICONS[item.status] ?? 'download';

    // progress is -1 for indeterminate, 0-100 otherwise
    const progressValue = item.progress > 0 ? item.progress / 100 : 0;
    const isIndeterminate = item.status === 'downloading' && item.progress === 0;

    const progressLabel = isError
      ? item.errorMessage ?? 'Download failed'
      : isCompleted
      ? 'Completed'
      : isIndeterminate
      ? `Connecting…  ${item.speed}`
      : `${item.progress.toFixed(1)}%${item.totalBytes > 0
          ? `  ·  ${formatBytes(item.downloadedBytes)} / ${formatBytes(item.totalBytes)}`
          : `  ·  ${formatBytes(item.downloadedBytes)}`}${item.speed !== '0 KB/s' ? `  ·  ${item.speed}` : ''}`;

    return (
      <View style={[styles.itemCard, { backgroundColor: theme.colors.surface }]}>
        {/* Header row */}
        <View style={styles.itemHeader}>
          <List.Icon icon={statusIcon} color={statusColor} style={styles.icon} />
          <View style={styles.itemText}>
            <Text variant="bodyMedium" numberOfLines={1} style={{ fontWeight: '600' }}>
              {item.metadata.title}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {item.selectedStream.quality}  ·  {item.selectedStream.mimeType}
            </Text>
          </View>

          {/* Action buttons */}
          <View style={styles.actionsRow}>
            {isDownloading && (
              <IconButton
                icon="pause"
                size={20}
                iconColor={theme.colors.primary}
                onPress={() => downloadManager.pauseDownload(item.id)}
              />
            )}
            {isPaused && (
              <IconButton
                icon="play"
                size={20}
                iconColor={theme.colors.primary}
                onPress={() => downloadManager.resumeDownload(item.id)}
              />
            )}
            {!isCompleted && (
              <IconButton
                icon="close"
                size={20}
                iconColor={theme.colors.error}
                onPress={() => downloadManager.cancelDownload(item.id)}
              />
            )}
            {isCompleted && (
              <IconButton
                icon="delete-outline"
                size={20}
                onPress={() => downloadManager.cancelDownload(item.id)}
              />
            )}
          </View>
        </View>

        {/* Progress bar */}
        {!isCompleted && !isError && (
          <ProgressBar
            progress={isIndeterminate ? undefined : progressValue}
            indeterminate={isIndeterminate}
            color={statusColor}
            style={styles.progressBar}
          />
        )}

        {/* Status label */}
        <Text
          variant="bodySmall"
          style={[styles.progressLabel, { color: isError ? theme.colors.error : theme.colors.onSurfaceVariant }]}
          numberOfLines={2}
        >
          {progressLabel}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {jobs.length === 0 ? (
        <View style={styles.empty}>
          <List.Icon icon="download-off" style={{ opacity: 0.4 }} />
          <Text variant="titleMedium" style={{ opacity: 0.4, marginTop: 8 }}>
            No active downloads
          </Text>
          <Text variant="bodySmall" style={{ opacity: 0.3, marginTop: 4, textAlign: 'center' }}>
            Head to the Home tab and paste a video URL to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
    gap: 12,
  },
  itemCard: {
    borderRadius: 12,
    padding: 12,
    elevation: 2,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    margin: 0,
    marginRight: 8,
  },
  itemText: {
    flex: 1,
    marginRight: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressBar: {
    marginTop: 10,
    height: 6,
    borderRadius: 3,
  },
  progressLabel: {
    marginTop: 6,
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
});
