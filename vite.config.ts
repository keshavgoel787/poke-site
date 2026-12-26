import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { projectSharing } from './scripts/projectSharing';
import { localSpotify } from './scripts/localSpotify.mjs';

export default defineConfig({
  plugins: [react(), projectSharing(), {
    name: 'local-spotify',
    configureServer(server) {
      server.middlewares.use('/api/spotify', localSpotify());
    },
  }],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
