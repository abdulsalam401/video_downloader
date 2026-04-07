import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import { List, ProgressBar, Text, IconButton, useTheme } from 'react-native-paper';
import { useDownloadStore, IDownloadJob } from '../../store/downloadStore';
import { downloadManager } from '../../services/DownloadManager';

export default function DownloadsScreen() {
  const jobsMap = useDownloadStore((state) => state.jobs);
  const jobs = React.useMemo(() => Object.values(jobsMap).sort((a, b) => b.createdAt - a.createdAt), [jobsMap]);
  const theme = useTheme();

  const renderItem = ({ item }: { item: IDownloadJob }) => {
    const isDownloading = item.status === 'downloading';
    const isPaused = item.status === 'paused';
    
    return (
      <List.Item
        title={item.metadata.title}
        description={
          <View style={styles.progressContainer}>
            <ProgressBar progress={item.progress / 100} color={theme.colors.primary} style={styles.bar} />
            <Text variant="bodySmall" style={styles.statusText}>
              {item.status.toUpperCase()} - {item.progress.toFixed(1)}%
            </Text>
          </View>
        }
        left={props => <List.Icon {...props} icon="download-circle" />}
        right={props => (
          <View style={styles.actions}>
            {isDownloading && (
              <IconButton icon="pause" size={20} onPress={() => downloadManager.pauseDownload(item.id)} />
            )}
            {isPaused && (
              <IconButton icon="play" size={20} onPress={() => downloadManager.resumeDownload(item.id)} />
            )}
            <IconButton icon="close" size={20} onPress={() => downloadManager.cancelDownload(item.id)} />
          </View>
        )}
        style={styles.item}
      />
    );
  };

  return (
    <View style={styles.container}>
      {jobs.length === 0 ? (
        <View style={styles.empty}>
          <Text variant="titleMedium">No active downloads</Text>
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
  },
  item: {
    marginBottom: 8,
    borderRadius: 8,
    elevation: 1,
  },
  progressContainer: {
    marginTop: 8,
  },
  bar: {
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    marginTop: 4,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
