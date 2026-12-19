import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import basicSsl from '@vitejs/plugin-basic-ssl'
import type { Connect, Plugin } from 'vite'

// The landing page is a plain file in public/home. GitHub Pages serves it at
// /home and /home/, but Vite's dev and preview servers hand any path without a
// file to the app, so they get the same rewrite here.
const landingPage = (): Plugin => {
  const rewrite: Connect.NextHandleFunction = (req, _res, next) => {
    const [path, query] = (req.url ?? '').split(/\?(.*)/s);
    if (path === '/home' || path === '/home/') req.url = `/home/index.html${query ? `?${query}` : ''}`;
    next();
  };
  return {
    name: 'landing-page',
    configureServer: (server) => { server.middlewares.use(rewrite); },
    configurePreviewServer: (server) => { server.middlewares.use(rewrite); },
  };
};

export default defineConfig(() => ({
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  },
  // Served at the root of the custom domain (v.trile.site — see
  // public/CNAME), not GitHub's default /voca/ subpath, so build and dev
  // both use '/'.
  base: '/',
  // Workers are started with { type: 'module' }, and pronunciationWorker
  // lazy-imports phonemizer — a split chunk, which the default 'iife' can't do.
  worker: { format: 'es' as const },
  // `npm run dev:phone`: served over HTTPS on the local network, for the iOS app on a real
  // iPhone (ios/build.sh dev). The microphone needs a secure context, which plain http on a
  // LAN address isn't; the app's debug build trusts this self-signed certificate.
  ...(process.env.VOCA_HTTPS ? { server: { host: true } } : {}),
  plugins: [
    ...(process.env.VOCA_HTTPS ? [basicSsl()] : []),
    landingPage(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // Registered from src/lib/pwaUpdate.ts instead of an injected script, so
      // we can re-check for a new build whenever the installed app resumes.
      injectRegister: false,
      // `injectManifest` (not the default `generateSW`) because push
      // notifications need a `push` listener inside the worker — see src/sw.ts,
      // which also reproduces the precache/navigation behaviour generateSW
      // used to provide.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Voca — Daily Vocabulary',
        short_name: 'Voca',
        description: 'Learn vocabulary through fun games.',
        theme_color: '#1b1246',
        background_color: '#1b1246',
        // Hide the browser chrome when installed. `fullscreen` also hides the
        // status bar on Android; falls back to `standalone` (no address bar)
        // where fullscreen isn't supported.
        display: 'fullscreen',
        display_override: ['fullscreen', 'standalone', 'minimal-ui'],
        orientation: 'portrait',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      // Without this there is no service worker at all under `npm run dev`, so
      // anything that awaits `navigator.serviceWorker.ready` — i.e. push —
      // hangs forever instead of failing. Reminders are untestable locally
      // otherwise.
      devOptions: {
        enabled: true,
        // src/sw.ts is an ES module and dev serves it unbundled.
        type: 'module',
      },
      injectManifest: {
        // Precache only the app shell. The heavy TTS/model chunks (Kokoro,
        // Transformers, ONNX Runtime, Piper) load on demand, so keep them out
        // of the precache to keep install small and preserve lazy loading.
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        // home/ is the landing page: always from the network, never a stale copy.
        globIgnores: ['home/**', '**/kokoro*', '**/transformers*', '**/ort*', '**/piper*', '**/voices_static*', '**/ttsWorker*'],
        // Every chunk must fit, or it isn't available offline. Pages are
        // lazy routes (src/App.tsx) so the learning content in src/data/*
        // rides with the page that uses it; the main chunk is ~1.6 MB and the
        // largest (GameWorld) ~1.8 MB. A page importing src/data/* eagerly
        // into the shell is what would push one back over.
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  optimizeDeps: {
    exclude: ['kokoro-js', '@mintplex-labs/piper-tts-web', 'onnxruntime-web'],
  },
}))
