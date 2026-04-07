import React from 'react';
import { View, StyleSheet, FlatList, Image } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import { useDownloadStore, IDownloadJob } from '../../store/downloadStore';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export default function LibraryScreen() {
  const jobsMap = useDownloadStore((state) => state.jobs);
  const completedJobs = React.useMemo(() => 
    Object.values(jobsMap)
      .filter(j => j.status === 'completed')
      .sort((a, b) => b.createdAt - a.createdAt)
  , [jobsMap]);
  const theme = useTheme();

  const handleShare = async (localUri: string | undefined) => {
    if (!localUri) return;
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(localUri);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDelete = async (id: string, localUri: string | undefined) => {
    if (localUri) {
      try {
        await FileSystem.deleteAsync(localUri);
      } catch (e) {}
    }
    useDownloadStore.getState().removeJob(id);
  };

  const renderItem = ({ item }: { item: IDownloadJob }) => (
    <Card style={styles.card}>
      {item.metadata.thumbnailUrl && (
        <Card.Cover source={{ uri: item.metadata.thumbnailUrl }} style={styles.cover} />
      )}
      <Card.Title 
        title={item.metadata.title} 
        subtitle={`${(item.totalBytes / (1024 * 1024)).toFixed(2)} MB`}
      />
      <Card.Actions>
        <IconButton icon="share-variant" onPress={() => handleShare(item.localUri)} />
        <IconButton icon="delete" iconColor="red" onPress={() => handleDelete(item.id, item.localUri)} />
      </Card.Actions>
    </Card>
  );

  return (
    <View style={styles.container}>
      {completedJobs.length === 0 ? (
        <View style={styles.empty}>
          <Text variant="titleMedium">No saved videos yet</Text>
        </View>
      ) : (
        <FlatList
          data={completedJobs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  list: { padding: 16 },
  card: { marginBottom: 16 },
  cover: { height: 160 },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});
