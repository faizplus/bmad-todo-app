import { resolve } from 'path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    testTimeout: 10000,
    include: ['src/**/*.test.ts', '../shared/**/*.test.ts'],
    env: {
      TEST_DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/bmad_todo_test',
    },
  },
  resolve: {
    alias: {
      '@shared': resolve(__dirname, '../shared'),
    },
  },
});
