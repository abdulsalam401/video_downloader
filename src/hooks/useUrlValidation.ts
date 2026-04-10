import { useState } from 'react';

export type ValidationStatus = 'empty' | 'invalid_url' | 'no_provider' | 'valid';

export interface ValidationState {
  status: ValidationStatus;
  isValid: boolean;
  provider?: string;
  error?: string;
}

export function useUrlValidation() {
  const [validationState, setValidationState] = useState<ValidationState>({
    status: 'empty',
    isValid: false,
  });

  const validateUrl = (url: string) => {
    if (!url.trim()) {
      setValidationState({ status: 'empty', isValid: false });
      return;
    }

    // Step 1: Check if it's a structurally valid URL
    let parsedUrl: URL;
    try {
      parsedUrl = new URL(url);
    } catch {
      setValidationState({
        status: 'invalid_url',
        isValid: false,
        error: 'Invalid URL — make sure it starts with https://',
      });
      return;
    }

    // Step 2: Lazy-import registry to avoid circular deps at module load time
    // We check provider matching but DO NOT block on no match —
    // the registry attempts extraction at resolve time.
    const { registry } = require('../api/providers');
    const provider = registry.resolveProvider(url);

    if (provider) {
      setValidationState({
        status: 'valid',
        isValid: true,
        provider: provider.name,
      });
    } else {
      // Still structurally valid URL — allow attempt, warn user
      setValidationState({
        status: 'no_provider',
        isValid: true, // allow the attempt
        error: `No provider for "${parsedUrl.hostname}" — will attempt generic extraction`,
      });
    }
  };

  return { validateUrl, validationState, setValidationState };
}
