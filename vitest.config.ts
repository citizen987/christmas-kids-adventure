import { atlas } from './assets/scripts/atlas.mjs';
import { content } from './tools/content/plugin.ts';
import { defineConfig } from 'vitest/config';

export default defineConfig({ plugins: [atlas(), content()], test: { include: ['tests/unit/**/*.test.ts'] } });
