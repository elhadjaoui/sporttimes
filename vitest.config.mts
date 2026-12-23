import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

// Unit tests for the site's pure logic (lib/*.test.ts). `@/` resolves to
// the repo root, as in tsconfig.json.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('.', import.meta.url)) },
  },
  // .tsx modules (the lineup image) use the automatic JSX runtime, as Next does.
  esbuild: { jsx: 'automatic' },
  test: {
    include: ['**/*.test.ts'],
    exclude: ['node_modules/**', '.next/**'],
  },
});
