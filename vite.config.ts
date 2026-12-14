import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // '' prefix → load every key from .env, not just the VITE_-exposed ones. This
  // value is only used by the dev server below; it is never shipped to the client.
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss()],

    /**
     * Build timestamp, baked in as a literal at build time.
     *
     * The 404 page prints this. A route that exists in the source but 404s in
     * production means one thing — the deploy predates it — and that fact is
     * otherwise invisible from the browser: the SPA fallback answers 200/304
     * for every path, so the network tab shows a perfectly healthy response for
     * a page that is not in the bundle. One date on screen replaces reading the
     * deployed bundle's route table by hand.
     */
    define: {
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
    },

    server: {
      proxy: {
        /**
         * The contact form is handled by the companion server in
         * server/index.js, which runs as its own process on :4001.
         *
         * contact.service.ts posts to a RELATIVE '/api/contact'. In production
         * that is same-origin and nginx proxies it to the companion server. In
         * dev the same relative URL resolves against the Vite dev server, which
         * has no such route — hence the 404.
         *
         * Proxying it here makes dev behave exactly like production, so the
         * frontend keeps one code path and nobody has to remember to comment a
         * localhost URL back out before deploying. It is also same-origin from
         * the browser's point of view, so the companion server's CORS allowlist
         * stops mattering (it only lists :5173, and Vite happily starts on
         * :5174 when that port is taken).
         *
         * Order confirmations do not appear here: the shared backend sends them
         * as part of POST /api/user-orders (branded via X-Storefront).
         */
        '/api/contact': {
          target: env.EMAIL_SERVER_URL || 'http://localhost:4001',
          changeOrigin: true,
        },
      },
    },

    build: {
      target: 'es2020',
      cssCodeSplit: true,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) return 'gsap'
            if (id.includes('node_modules/framer-motion')) return 'motion'
            return undefined
          },
        },
      },
    },
  }
})
