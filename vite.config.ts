import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { projectSharing } from './scripts/projectSharing';

export default defineConfig({
  plugins: [react(), projectSharing()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});
