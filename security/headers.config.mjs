/**
 * Single source of truth for every HTTP security header served by the site.
 *
 * `public/_headers` (Cloudflare Workers static assets) and the `headers` block
 * in `vercel.json` are generated from this file. Run `npm run headers:generate`
 * after editing and `npm run headers:check` in CI to catch drift.
 */

/** Directives whose presence is required by the deployment contract. */
export const REQUIRED_CSP_DIRECTIVES = [
  'default-src',
  'script-src',
  'style-src',
  'img-src',
  'font-src',
  'connect-src',
  'worker-src',
  'media-src',
  'manifest-src',
  'frame-src',
  'frame-ancestors',
  'object-src',
  'base-uri',
  'form-action',
];

/**
 * Google Maps embeds are the only third-party frame the site needs. Keeping
 * the allow-list to the two documented origins avoids a `https:` wildcard.
 */
export const GOOGLE_MAPS_FRAME_ORIGINS = [
  'https://www.google.com',
  'https://maps.google.com',
];

/** Ordered CSP directives. An empty array renders a valueless directive. */
export const CSP_DIRECTIVES = [
  ['default-src', ["'self'"]],
  ['script-src', ["'self'"]],
  ['style-src', ["'self'", "'unsafe-inline'"]],
  ['img-src', ["'self'", 'data:']],
  ['font-src', ["'self'"]],
  ['connect-src', ["'self'"]],
  ['worker-src', ["'self'", 'blob:']],
  ['media-src', ["'self'"]],
  ['manifest-src', ["'self'"]],
  ['frame-src', GOOGLE_MAPS_FRAME_ORIGINS],
  ['frame-ancestors', ["'none'"]],
  ['object-src', ["'none'"]],
  ['base-uri', ["'self'"]],
  ['form-action', ["'self'"]],
  ['upgrade-insecure-requests', []],
];

export const CSP = CSP_DIRECTIVES
  .map(([directive, values]) => (values.length ? `${directive} ${values.join(' ')}` : directive))
  .join('; ');

/** Headers applied to every response, in a stable order. */
export const SECURITY_HEADERS = [
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'DENY'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains'],
  [
    'Permissions-Policy',
    // Only long-standing, widely recognised features are listed. `usb=()` and
    // the sensor directives made older Chromium WebViews log
    // "Unrecognized feature" warnings for every page load, and the site never
    // requests any of them.
    'camera=(), microphone=(), geolocation=(), payment=()',
  ],
  ['Content-Security-Policy', CSP],
];

/** Cloudflare `_headers` cache rules (not security headers). */
export const CACHE_RULES = [
  ['/', 'Cache-Control: public, max-age=0, must-revalidate'],
  ['/index.html', 'Cache-Control: public, max-age=0, must-revalidate'],
  ['/assets/*', 'Cache-Control: public, max-age=31536000, immutable'],
];

export function renderCloudflareHeaders() {
  const security = SECURITY_HEADERS.map(([key, value]) => `  ${key}: ${value}`).join('\n');
  const cache = CACHE_RULES.map(([path, rule]) => `${path}\n  ${rule}`).join('\n\n');
  return `/*\n${security}\n\n${cache}\n`;
}

export function renderVercelHeaders() {
  return SECURITY_HEADERS.map(([key, value]) => ({ key, value }));
}
