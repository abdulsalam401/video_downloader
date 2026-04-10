import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Keyboard,
  ScrollView,
  Image,
  TouchableOpacity,
  Clipboard,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  Text,
  useTheme,
  Dialog,
  Portal,
  List,
  Chip,
  ActivityIndicator,
  Snackbar,
} from 'react-native-paper';
import { useUrlValidation } from '../../hooks/useUrlValidation';
import { registry } from '../../api/providers';
import { downloadManager } from '../../services/DownloadManager';
import { BACKEND_CONFIGURED } from '../../config/apiKeys';
import { VideoMetadata, VideoFormat } from '../../types/provider.interface';

const PROVIDER_ICONS: Record<string, string> = {
  YouTubeProvider: 'youtube',
  TikTokProvider: 'music-note',
  InstagramFacebookProvider: 'instagram',
  DirectUrlProvider: 'link',
  OpenSourceTestAdapter: 'database',
};

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function HomeScreen() {
  const [url, setUrl] = useState('');
  const { validateUrl, validationState } = useUrlValidation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showQualityDialog, setShowQualityDialog] = useState(false);
  const [activeMetadata, setActiveMetadata] = useState<VideoMetadata | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState('');
  const theme = useTheme();

  const handlePaste = async () => {
    try {
      const text = await Clipboard.getString();
      if (text) {
        setUrl(text);
        validateUrl(text);
      }
    } catch { /* Clipboard access not available on all platforms */ }
  };

  const handleResolve = async () => {
    Keyboard.dismiss();
    if (!validationState.isValid) return;

    setIsProcessing(true);
    setActiveMetadata(null);
    try {
      const metadata = await registry.getMetadata(url);

      if (!metadata) {
        setSnackbarMsg('No provider found for this URL. Try a direct .mp4 link.');
        return;
      }

      const hasFormats = metadata.formats && metadata.formats.length > 0;
      const hasDirectUrl = !!metadata.directUrl;

      if (!hasFormats && !hasDirectUrl) {
        setSnackbarMsg('No downloadable streams found in this link.');
        return;
      }

      setActiveMetadata(metadata);
      setShowQualityDialog(true);
    } catch (error: any) {
      const msg: string = error?.message ?? 'Unknown error';
      // Surface API key hint for social platform errors
      if (msg.includes('RapidAPI key') || msg.includes('apiKeys.ts')) {
        setSnackbarMsg('⚙️ API key required — see src/config/apiKeys.ts');
      } else {
        setSnackbarMsg(msg);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const executeDownload = (stream: VideoFormat) => {
    setShowQualityDialog(false);
    if (!activeMetadata) return;
    downloadManager.startDownload(activeMetadata, stream);
    setSnackbarMsg(`⬇️ Download started — "${stream.quality}"`);
    setUrl('');
    validateUrl('');
  };

  const providerIcon = validationState.provider
    ? (PROVIDER_ICONS[validationState.provider] ?? 'check-circle')
    : null;

  const isValidAndMatched =
    validationState.status === 'valid' && validationState.provider;

  const showBackendWarning =
    !BACKEND_CONFIGURED &&
    validationState.provider === 'UniversalSocialProvider';

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Card style={styles.card} elevation={3}>
        <Card.Content>
          <Text variant="headlineSmall" style={styles.heading}>
            Video Downloader
          </Text>
          <Text variant="bodySmall" style={[styles.subHeading, { color: theme.colors.onSurfaceVariant }]}>
            YouTube · TikTok · Instagram · Direct MP4
          </Text>

          {/* URL Input */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              mode="outlined"
              label="Paste video URL..."
              value={url}
              onChangeText={(text) => {
                setUrl(text);
                validateUrl(text);
              }}
              autoCapitalize="none"
              keyboardType="url"
              autoCorrect={false}
              right={
                url.length > 0
                  ? <TextInput.Icon icon="close" onPress={() => { setUrl(''); validateUrl(''); }} />
                  : <TextInput.Icon icon="content-paste" onPress={handlePaste} />
              }
            />
          </View>

          {/* Validation feedback */}
          {validationState.status === 'invalid_url' && (
            <Text style={[styles.message, { color: theme.colors.error }]}>
              ⚠️ {validationState.error}
            </Text>
          )}

          {validationState.status === 'no_provider' && (
            <Text style={[styles.message, { color: theme.colors.tertiary ?? '#e6a817' }]}>
              ⚠️ {validationState.error}
            </Text>
          )}

          {/* Matched provider chip */}
          {isValidAndMatched && (
            <View style={styles.chipRow}>
              <Chip
                icon={providerIcon ?? 'check'}
                mode="flat"
                compact
                style={styles.chip}
              >
                {validationState.provider}
              </Chip>
            </View>
          )}

          {/* Backend not configured warning */}
          {showBackendWarning && (
            <Text style={[styles.message, { color: '#e6a817' }]}>
              🔧 Deploy the free backend first — see{' '}
              <Text style={{ fontWeight: 'bold' }}>backend/README.md</Text>
              , then set{' '}
              <Text style={{ fontWeight: 'bold' }}>BACKEND_URL</Text>
              {' '}in config/apiKeys.ts
            </Text>
          )}
        </Card.Content>

        <Card.Actions style={styles.actions}>
          <Button
            mode="contained"
            icon={isProcessing ? undefined : 'download'}
            onPress={handleResolve}
            disabled={!validationState.isValid || isProcessing}
            contentStyle={styles.buttonContent}
          >
            {isProcessing ? 'Resolving...' : 'Get Download Links'}
          </Button>
        </Card.Actions>
      </Card>

      {/* ── Quality selection dialog ── */}
      <Portal>
        <Dialog
          visible={showQualityDialog}
          onDismiss={() => setShowQualityDialog(false)}
          style={styles.dialog}
        >
          <Dialog.Title>Choose Quality</Dialog.Title>

          {/* Thumbnail + title */}
          {activeMetadata && (
            <View style={styles.metadataRow}>
              {activeMetadata.thumbnailUrl ? (
                <Image
                  source={{ uri: activeMetadata.thumbnailUrl }}
                  style={styles.thumbnail}
                  resizeMode="cover"
                />
              ) : null}
              <View style={styles.metaText}>
                <Text variant="titleSmall" numberOfLines={2}>
                  {activeMetadata.title}
                </Text>
                {activeMetadata.duration > 0 && (
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {Math.floor(activeMetadata.duration / 60)}m{' '}
                    {activeMetadata.duration % 60}s
                  </Text>
                )}
              </View>
            </View>
          )}

          <Dialog.ScrollArea style={{ maxHeight: 280 }}>
            <ScrollView>
              {activeMetadata?.formats?.map((format, index) => (
                <List.Item
                  key={index}
                  title={format.quality}
                  description={`${format.mimeType}${format.size ? `  ·  ${formatBytes(format.size)}` : ''}`}
                  left={props => <List.Icon {...props} icon="video-high-definition" />}
                  onPress={() => executeDownload(format)}
                  style={styles.listItem}
                />
              ))}

              {/* Fallback for directUrl-only metadata */}
              {activeMetadata?.directUrl &&
                (!activeMetadata?.formats || activeMetadata.formats.length === 0) && (
                  <List.Item
                    title="Original"
                    description="Direct media stream"
                    left={props => <List.Icon {...props} icon="video" />}
                    onPress={() =>
                      executeDownload({
                        quality: 'Original',
                        url: activeMetadata!.directUrl!,
                        mimeType: 'video/mp4',
                      })
                    }
                    style={styles.listItem}
                  />
                )}
            </ScrollView>
          </Dialog.ScrollArea>

          <Dialog.Actions>
            <Button onPress={() => setShowQualityDialog(false)}>Cancel</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>

      {/* Snackbar for notifications */}
      <Snackbar
        visible={snackbarMsg.length > 0}
        onDismiss={() => setSnackbarMsg('')}
        duration={4000}
        action={{ label: 'OK', onPress: () => setSnackbarMsg('') }}
      >
        {snackbarMsg}
      </Snackbar>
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
    paddingBottom: 4,
  },
  heading: {
    fontWeight: '700',
    marginBottom: 2,
  },
  subHeading: {
    marginBottom: 16,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  input: {
    flex: 1,
    marginBottom: 4,
  },
  message: {
    marginTop: 6,
    marginBottom: 4,
    fontSize: 13,
    lineHeight: 18,
  },
  chipRow: {
    flexDirection: 'row',
    marginTop: 8,
    gap: 6,
  },
  chip: {
    alignSelf: 'flex-start',
  },
  actions: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  buttonContent: {
    height: 44,
  },
  dialog: {
    borderRadius: 16,
  },
  metadataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  thumbnail: {
    width: 80,
    height: 56,
    borderRadius: 6,
    backgroundColor: '#1a1a1a',
  },
  metaText: {
    flex: 1,
  },
  listItem: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2a2a2a',
  },
});
