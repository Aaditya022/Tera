/** Validate configured API/WS endpoints before any session or order data is sent. */
export function deploymentEndpoint(raw: string, fallback: string, origin: string): string {
  if (!raw) return raw;
  try {
    const url = new URL(raw, origin);
    if (['http:', 'https:', 'ws:', 'wss:'].includes(url.protocol) && !url.username && !url.password &&
        !/(^|\.)(satisfecho\.de|amvara\.de|amvara9)\.?$/i.test(url.hostname)) return raw;
  } catch { /* Malformed configuration uses local proxy. */ }
  return fallback;
}
