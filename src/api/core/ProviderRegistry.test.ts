import { ProviderRegistry } from './ProviderRegistry';
import { DirectUrlProvider } from '../providers/DirectUrlProvider';
import { OpenSourceTestAdapter } from '../providers/OpenSourceTestAdapter';

describe('ProviderRegistry', () => {
  let registry: ProviderRegistry;

  beforeEach(() => {
    registry = new ProviderRegistry();
    registry.register(new DirectUrlProvider());
    registry.register(new OpenSourceTestAdapter());
  });

  test('resolves direct MP4 URLs to DirectUrlProvider', () => {
    const provider = registry.resolveProvider('https://example.com/video.mp4');
    expect(provider?.name).toBe('DirectUrlProvider');
  });

  test('resolves archive.org links to OpenSourceTestAdapter', () => {
    const provider = registry.resolveProvider('https://archive.org/details/test_video');
    expect(provider?.name).toBe('OpenSourceTestAdapter');
  });

  test('returns null for randomly unsupported generic URLs', () => {
    const provider = registry.resolveProvider('https://example.com/page.html');
    expect(provider).toBeNull();
  });
});
