import { IProvider, VideoMetadata, DownloadOptions, DownloadResult } from '../../types/provider.interface';

export class ProviderRegistry {
  private providers: Map<string, IProvider> = new Map();
  private urlPatterns: Array<{ provider: IProvider; pattern: RegExp }> = [];

  register(provider: IProvider): void {
    if (this.providers.has(provider.name)) {
      console.warn(`Provider ${provider.name} already registered, overwriting`);
    }
    
    this.providers.set(provider.name, provider);
    
    for (const pattern of provider.patterns) {
      this.urlPatterns.push({ provider, pattern });
    }
  }

  resolveProvider(url: string): IProvider | null {
    const match = this.urlPatterns.find(entry => entry.pattern.test(url));
    if (match) {
      return match.provider;
    }
    return null;
  }

  async getMetadata(url: string): Promise<VideoMetadata | null> {
    const provider = this.resolveProvider(url);
    if (!provider) return null;
    return provider.fetchMetadata(url);
  }

  listProviders(): string[] {
    return Array.from(this.providers.keys());
  }
}

// Export a singleton instance globally
export const registry = new ProviderRegistry();
