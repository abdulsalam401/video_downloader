# Adding Custom Providers

To integrate a new API endpoint, tracking domain, or backend connection to the **Video Downloader Provider System**, follow this pattern. By extending modular providers, we never have to modify existing components (`HomeScreen` or `DownloadManager`).

## 1. Create your Provider Class
Create a new file in `src/api/providers/`. Your class must conform to `IProvider` from `src/types/provider.interface.ts`.

```typescript
import { IProvider, VideoMetadata } from '../../types/provider.interface';

export class MyCustomProvider implements IProvider {
  name = 'MyCustomProvider'; // Uniquely identifies your class in the Registry
  
  // A list of regex definitions. If the URL matches ANY of these, the registry will route it here.
  patterns = [
    /api\.mycompany\.com\/.*/i,
    /vimeo\.com\//i
  ];

  canHandle(url: string): boolean {
    return this.patterns.some(pattern => pattern.test(url));
  }

  async fetchMetadata(url: string): Promise<VideoMetadata> {
    // Inject headers or authentication required for your specific API.
    const res = await fetch(url, { headers: { 'Authorization': 'Bearer ABC' } });
    const data = await res.json();
    
    return {
      title: data.title,
      duration: data.duration,
      formats: data.streams.map(stream => ({
        quality: stream.quality,
        url: stream.fileUrl,
        mimeType: 'video/mp4'
      }))
    };
  }
}
```

## 2. Register Your Provider
Head over to `src/api/providers/index.ts` and drop it into `initializeProviders()`:

```typescript
import { MyCustomProvider } from './MyCustomProvider';

export function initializeProviders() {
  registry.register(new DirectUrlProvider());
  // Add your custom provider here:
  registry.register(new MyCustomProvider());
}
```

You are done! If a user pastes a URL matching your regex patterns, the registry will automatically utilize your logic, display the matched validation state on screen, and seamlessly construct the payload for standard execution.
