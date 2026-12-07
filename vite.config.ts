/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { oficinaHtml } from './vite/oficina-html.ts';

export default defineConfig({
  plugins: [react(), tailwindcss(), oficinaHtml()],
  test: { environment: 'node' },
});
