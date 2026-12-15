import { readdirSync, readFileSync } from 'node:fs';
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
  define: {
    __BRAND_LOGO__: JSON.stringify('data:image/svg+xml;base64,' + readFileSync(resolve('public/logo.svg')).toString('base64')),
  },
  plugins: [
    react(),
    single
      ? viteSingleFile({ removeViteModuleLoader: true, outputFileName: 'fretboard-trainer.html' })
      : VitePWA({
          registerType: 'autoUpdate',
          includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'logo.svg'],
          manifest: {
            name: 'Fretboard Trainer',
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
              { src: 'pwa-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
              { src: 'pwa-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
              { src: 'pwa-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            ],
          },
          workbox: {
            globPatterns: ['**/*.{js,css,html,svg,png,ico,webmanifest,mp3}'],
            skipWaiting: true,
            clientsClaim: true,
          },
        }),
    single ? inlineDiskIcons() : null,
    guitarSampleModule(),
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
        const png32 = readFileSync(resolve('public/favicon-32.png'));
        const png = readFileSync(resolve('public/apple-touch-icon.png'));
        const svgHref = `data:image/svg+xml,${encodeURIComponent(svg.toString('utf8'))}`;
        const png32Href = `data:image/png;base64,${png32.toString('base64')}`;
        const pngHref = `data:image/png;base64,${png.toString('base64')}`;
        return html
          .replace(/href="[^"]*favicon\.svg"/, `href="${svgHref}"`)
          .replace(/href="[^"]*favicon-32\.png"/, `href="${png32Href}"`)
          .replace(/href="[^"]*apple-touch-icon\.png"/, `href="${pngHref}"`);
      },
    },
  };
}

/** In the single-file build, guitar mp3s become data URIs. Otherwise the module is empty and the app fetches files. */
function guitarSampleModule(): Plugin {
  const virtualId = 'virtual:guitar-samples';
  const resolvedId = `\0${virtualId}`;
  return {
    name: 'guitar-samples',
    resolveId(source) {
      if (source === virtualId) return resolvedId;
      return null;
    },
    load(id) {
      if (id !== resolvedId) return null;
      if (process.env.VITE_EMBED_SAMPLES !== '1') return 'export const samples = {}\n';
      const dir = resolve('public/samples/guitar');
      const samples: Record<string, string> = {};
      for (const name of readdirSync(dir)) {
        if (!name.endsWith('.mp3')) continue;
        const bytes = readFileSync(resolve(dir, name));
        samples[name.slice(0, -4)] = `data:audio/mpeg;base64,${bytes.toString('base64')}`;
      }
      return `export const samples = ${JSON.stringify(samples)}\n`;
    },
  };
}
