import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import newVideos from './api/new-videos.js';
import push from './api/push.js';
import { handleYoutubeSearch } from './server/youtubeSearch.js';

// Serves /api during `vite dev` and `vite preview`.
// In production the same logic runs as a Vercel function (api/yt-search.js).
function youtubeSearchMiddlewarePlugin() {
  const attachMiddleware = (middlewares) => {
    middlewares.use('/api/new-videos', newVideos);
    middlewares.use('/api/push', push);
    middlewares.use('/api/yt-search', async (req, res) => {
      try {
        const body = await handleYoutubeSearch(req.url);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(body));
      } catch (err) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: err?.message || 'Search failed', items: [] }));
      }
    });
  };

  return {
    name: 'biryaniverse-yt-search-proxy',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'));

export default defineConfig({
  base: '/',
  // Shown in My profile; raise "version" in package.json for a new release
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [react(), tailwindcss(), youtubeSearchMiddlewarePlugin()],
  build: {
    rollupOptions: {
      output: {
        // Libraries change less often than app code, so cache them apart.
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor';
        },
      },
    },
  },
});
