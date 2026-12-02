import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const DEMO_URL = 'https://shanti-sagar-hotel.meetatiwari47.workers.dev';

function siteMode() {
  return process.env.VITE_SITE_MODE === 'production' ? 'production' : 'demo';
}

function siteUrl() {
  return (process.env.VITE_SITE_URL || DEMO_URL).replace(/\/$/, '');
}

/**
 * Demo builds stay noindex. Authorized production builds add canonical,
 * Open Graph, Twitter and Restaurant structured data, and emit robots/sitemap.
 * Business facts come from the public listing in `restaurantData.ts`; unknown
 * values (hours, prices, ratings) are deliberately omitted rather than invented.
 */
function seoPlugin() {
  return {
    name: 'site-seo',
    apply: 'build' as const,
    transformIndexHtml(html: string) {
      if (siteMode() !== 'production') return html;
      const url = siteUrl();
      const image = `${url}/images/editorial/masala-dosa-900.webp`;
      const structured = {
        '@context': 'https://schema.org',
        '@type': 'Restaurant',
        name: 'Shanti Sagar Pure Veg',
        url: `${url}/`,
        image,
        telephone: '+912512527778',
        servesCuisine: ['Indian', 'South Indian', 'North Indian', 'Vegetarian'],
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Maharishi Complex, Camp Road',
          addressLocality: 'Ulhasnagar',
          addressRegion: 'Maharashtra',
          postalCode: '421005',
          addressCountry: 'IN',
        },
        menu: `${url}/#menu`,
      };
      const tags = [
        `<link rel="canonical" href="${url}/" />`,
        `<meta property="og:url" content="${url}/" />`,
        '<meta property="og:site_name" content="Shanti Sagar Pure Veg" />',
        `<meta property="og:image" content="${image}" />`,
        '<meta name="twitter:card" content="summary_large_image" />',
        '<meta name="twitter:title" content="Shanti Sagar Pure Veg — Pure Vegetarian. Pure Happiness." />',
        '<meta name="twitter:description" content="South Indian favourites, North Indian comfort and a table worth sharing in Ulhasnagar." />',
        `<meta name="twitter:image" content="${image}" />`,
        `<script type="application/ld+json">${JSON.stringify(structured)}</script>`,
      ].join('\n    ');
      return html
        .replace(/\s*<meta name="robots"[^>]*>/i, '')
        .replace(/\s*<meta property="og:image"[^>]*>/i, '')
        .replace('</head>', `  ${tags}\n  </head>`);
    },
    generateBundle() {
      const url = siteUrl();
      if (siteMode() === 'production') {
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\nSitemap: ${url}/sitemap.xml\n`,
        });
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${url}/</loc><changefreq>monthly</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
        });
      } else {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' });
      }
    },
  };
}

function buildCommit() {
  const fromEnvironment = process.env.WORKERS_CI_COMMIT_SHA || process.env.GITHUB_SHA;
  if (fromEnvironment && /^[0-9a-f]{40}$/i.test(fromEnvironment)) return fromEnvironment;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return null;
  }
}

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    seoPlugin(),
    {
      name: 'release-revision',
      apply: 'build',
      generateBundle() {
        this.emitFile({ type: 'asset', fileName: 'release.json', source: JSON.stringify({ commit: buildCommit(), design: 'cinematic-v4' }) });
      },
    },
  ],
  build: {
    target: ['es2020', 'safari15.4'],
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core';
          if (id.endsWith('/three/build/three.module.js')) return 'three-renderer';
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
});
