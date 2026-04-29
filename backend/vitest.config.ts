import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 10000,
    include: ['src/**/*.test.ts', '../shared/**/*.test.ts'],
    env: {
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test',
    },
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'text-summary'],
      reportsDirectory: './coverage',
      include: ['src/**/*.ts', '../shared/**/*.ts'],
      exclude: ['src/**/*.test.ts', 'src/server.ts', '../shared/**/*.test.ts'],
    },
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared'),
    },
  },
});
