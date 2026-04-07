import React, { useState } from 'react';
import { View, StyleSheet, Keyboard } from 'react-native';
import { TextInput, Button, Card, Text, useTheme } from 'react-native-paper';
import { mockProvider } from '../../api/MockVideoProvider';
import { downloadManager } from '../../services/DownloadManager';
import { VideoMetadata } from '../../api/IVideoProvider';

export default function HomeScreen() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [error, setError] = useState('');
  const theme = useTheme();

  const handleResolve = async () => {
    Keyboard.dismiss();
    setError('');
    setMetadata(null);
    setLoading(true);

    try {
      if (!mockProvider.canHandleUrl(url)) {
        throw new Error("Unsupported URL or Provider");
      }
      const data = await mockProvider.resolveVideo(url);
      setMetadata(data);
    } catch (e: any) {
      setError(e.message || "Failed to resolve video. Try a URL with 'mock' in it.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (metadata && metadata.availableStreams.length > 0) {
      // Pick highest quality for MVP
      const stream = metadata.availableStreams[0];
      downloadManager.startDownload(metadata, stream);
      // Let user know or navigate
      alert("Download started!");
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Card style={styles.card}>
        <Card.Title title="Download Video" subtitle="Paste your authorized link below" />
        <Card.Content>
          <TextInput
            label="Video URL"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            mode="outlined"
            style={styles.input}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}

          {metadata && (
            <View style={styles.metaContainer}>
              <Text variant="titleMedium">{metadata.title}</Text>
              <Text variant="bodyMedium">{metadata.description}</Text>
              <Text variant="bodySmall">Available Streams: {metadata.availableStreams.length}</Text>
            </View>
          )}
        </Card.Content>
        <Card.Actions>
          {!metadata ? (
            <Button mode="contained" onPress={handleResolve} loading={loading} disabled={!url || loading}>
              Resolve Link
            </Button>
          ) : (
            <Button mode="contained" onPress={handleDownload} icon="download">
              Start Download
            </Button>
          )}
        </Card.Actions>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
  },
  card: {
    paddingBottom: 8,
  },
  input: {
    marginBottom: 12,
  },
  error: {
    color: 'red',
    marginBottom: 12,
  },
  metaContainer: {
    marginTop: 12,
    padding: 12,
    borderRadius: 8,
  }
});
