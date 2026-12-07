/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import { oficinaHtml } from './vite/oficina-html.ts';

/**
 * Hospedagem em subpasta: o caminho de VITE_SITE_URL vira o `base` do Vite.
 * Ex.: VITE_SITE_URL=https://biomacode.com.br/agenda-oficina → base "/agenda-oficina/".
 * `--base` na linha de comando continua tendo prioridade.
 */
function baseDoSite(siteUrl?: string): string {
  if (!siteUrl) return '/';
  const caminho = new URL(siteUrl).pathname.replace(/\/+$/, '');
  return `${caminho}/`;
}

export default defineConfig(({ mode }) => ({
  base: baseDoSite(loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL),
  plugins: [react(), tailwindcss(), oficinaHtml()],
  test: { environment: 'node' },
}));
