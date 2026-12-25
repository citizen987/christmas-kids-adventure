import { atlas } from './assets/scripts/atlas.mjs';
import { defineConfig } from 'vitest/config';

export default defineConfig({ plugins: [atlas()], test: { include: ['tests/unit/**/*.test.ts'] } });
