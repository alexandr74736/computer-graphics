import { fileURLToPath, URL } from 'node:url';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite';
import { routePaths } from './src/shared/config/routes.ts';

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'static-route-pages',
      apply: 'build',
      enforce: 'post',
      generateBundle(_, bundle) {
        // GitHub Pages serves a directory index when a nested route is opened directly.
        const index = bundle['index.html'];
        if (index?.type !== 'asset') this.error('Missing index.html');
        for (const path of Object.values(routePaths)) {
          if (path === '/') continue;
          this.emitFile({ type: 'asset', fileName: `${path.slice(1)}/index.html`, source: index.source });
        }
      },
    },
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
