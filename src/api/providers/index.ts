import { registry } from '../core/ProviderRegistry';

// Universal social provider — handles YouTube, TikTok, Instagram,
// Facebook, Twitter/X, Vimeo, Dailymotion — one API subscription
import { UniversalSocialProvider } from './UniversalSocialProvider';

// Generic / direct URL fallback providers
import { DirectUrlProvider } from './DirectUrlProvider';
import { OpenSourceTestAdapter } from './OpenSourceTestAdapter';

export function initializeProviders() {
  // Social platforms — registered first for priority matching
  registry.register(new UniversalSocialProvider());

  // Generic direct-URL and test providers
  registry.register(new DirectUrlProvider());
  registry.register(new OpenSourceTestAdapter());

  console.log('[ProviderRegistry] Initialized providers:', registry.listProviders());
}

initializeProviders();

export { registry };
