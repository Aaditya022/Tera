import { commitHash, version } from './commit-hash';
import { deploymentEndpoint } from './deployment-endpoint';

/** Use same-origin /api when configured URL points to another host (e.g. server has API_URL=http://localhost:4202/api). */
function getApiUrl(): string {
  if (typeof window === 'undefined') return '/api';
  const raw = deploymentEndpoint((window as any).__API_URL__, '/api', window.location.origin);
  if (!raw) return '/api';
  if (raw.startsWith('/')) return raw;
  try {
    const u = new URL(raw);
    if (u.host !== window.location.host) return '/api';
  } catch (_) {}
  return raw;
}

function getWsUrl(): string {
  if (typeof window === 'undefined') return '';
  const raw = deploymentEndpoint((window as any).__WS_URL__, '/ws', window.location.origin);
  if (!raw) return `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
  if (raw.startsWith('ws')) {
    try {
      const u = new URL(raw);
      if (u.host !== window.location.host) return `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/ws`;
    } catch (_) {}
  }
  return raw;
}

export const environment = {
  production: true,
  staging: false,
  apiUrl: getApiUrl(),
  wsUrl: getWsUrl(),
  stripePublishableKey: (typeof window !== 'undefined' && (window as any).__STRIPE_PUBLISHABLE_KEY__) || '',
  version,
  commitHash,
};
