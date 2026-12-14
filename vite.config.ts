import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Project Pages live at /<repo>/ . Local `npm run dev` keeps base '/'.
// `npm run build:single` sets BUILD_SINGLE so the app is one HTML file for file://.
const single = process.env.BUILD_SINGLE === '1';
const base = single ? './' : (process.env.VITE_BASE ?? '/');

export default defineConfig({
  base,
  plugins: [
    react(),
    single
      ? viteSingleFile({ removeViteModuleLoader: true, outputFileName: 'fretboard-trainer.html' })
      : VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
          manifest: {
            name: 'Fretboard',
            short_name: 'Fretboard',
            description:
              'A personal guitar fretboard trainer. Notes, intervals, triads, scales, and arpeggios. Saved on this device.',
            lang: 'en',
            dir: 'ltr',
            start_url: './',
            scope: './',
            display: 'standalone',
            background_color: '#F6F3EE',
            theme_color: '#F6F3EE',
            icons: [
              { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
              { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
              { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest}'],
          },
        }),
    single ? inlineDiskIcons() : null,
  ].filter((plugin) => plugin !== null),
});

/** Favicon links in index.html are public files. Inline them so the HTML does not depend on neighbors. */
function inlineDiskIcons(): Plugin {
  return {
    name: 'inline-disk-icons',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const svg = readFileSync(resolve('public/favicon.svg'));
        const png = readFileSync(resolve('public/apple-touch-icon.png'));
        const svgHref = `data:image/svg+xml,${encodeURIComponent(svg.toString('utf8'))}`;
        const pngHref = `data:image/png;base64,${png.toString('base64')}`;
        return html
          .replace(/href="[^"]*favicon\.svg"/, `href="${svgHref}"`)
          .replace(/href="[^"]*apple-touch-icon\.png"/, `href="${pngHref}"`);
      },
    },
  };
}
