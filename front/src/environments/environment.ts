import { commitHash, version } from './commit-hash';
import { deploymentEndpoint } from './deployment-endpoint';
import { version as packageVersion } from '../../package.json';

// DEV only: when commit-hash.ts still has placeholder 0.0.0 (e.g. ng serve without get-commit-hash.js)

// Helper to get window config, treating empty string as valid (for relative URLs via HAProxy)
const getWindowConfig = (key: string, fallback: string): string => {
  if (typeof window === 'undefined') return fallback;
  const value = (window as any)[key];
  if (key === '__API_URL__' || key === '__WS_URL__') return deploymentEndpoint(value ?? fallback, fallback, window.location.origin);
  return value !== undefined ? value : fallback;
};

export const environment = {
  production: false,
  staging: false,
  apiUrl: getWindowConfig('__API_URL__', '/api'),
  wsUrl: getWindowConfig('__WS_URL__', '/ws'),
  stripePublishableKey: getWindowConfig('__STRIPE_PUBLISHABLE_KEY__', ''),
  version: (version as string) !== '0.0.0' ? version : packageVersion,
  commitHash,
};
