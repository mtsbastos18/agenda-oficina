import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadEnv, runnerImport, type Plugin, type ResolvedConfig } from 'vite';
import type { OficinaConfig } from '../src/config/types';
import type { gerarHead as GerarHead } from '../src/lib/seo';

/**
 * Coloca as meta tags/OG/JSON-LD de cada oficina direto no HTML estático, porque os robôs
 * de preview (WhatsApp, Facebook, Google) não executam JavaScript.
 *
 *  - Com VITE_OFICINA: o index.html recebe as tags daquela oficina.
 *  - Sem VITE_OFICINA: gera também dist/o/<slug>/index.html para cada oficina.
 *
 * O bloco entre os marcadores abaixo, no index.html, é substituído.
 */
const INICIO = '<!--oficina:head-->';
const FIM = '<!--/oficina:head-->';
const BLOCO = new RegExp(`${INICIO}[\\s\\S]*?${FIM}`);

const DIR_OFICINAS = resolve(import.meta.dirname, '../src/config/oficinas');

async function carregarOficinas(): Promise<OficinaConfig[]> {
  const arquivos = (await readdir(DIR_OFICINAS)).filter(
    (f) => f.endsWith('.ts') && f !== 'index.ts',
  );
  return Promise.all(
    arquivos.map(
      async (f) =>
        (await runnerImport<{ default: OficinaConfig }>(join(DIR_OFICINAS, f))).module.default,
    ),
  );
}

async function carregarGerarHead(): Promise<typeof GerarHead> {
  return (
    await runnerImport<{ gerarHead: typeof GerarHead }>(
      resolve(import.meta.dirname, '../src/lib/seo.ts'),
    )
  ).module.gerarHead;
}

/**
 * URL pública, necessária para og:image absoluto (o WhatsApp ignora caminhos relativos).
 * Usa VITE_SITE_URL; senão, as variáveis que Vercel e Netlify definem no build.
 */
function urlDoSite(env: Record<string, string>): string | undefined {
  if (env.VITE_SITE_URL) return env.VITE_SITE_URL;
  if (process.env.URL) return process.env.URL; // Netlify
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return vercel ? `https://${vercel}` : undefined;
}

export function oficinaHtml(): Plugin {
  let config: ResolvedConfig;
  let env: Record<string, string>;
  let oficinas: OficinaConfig[] = [];
  let gerarHead: typeof GerarHead;

  const injetar = (html: string, cfg: OficinaConfig, caminho: string) =>
    html.replace(
      BLOCO,
      `${INICIO}\n    ${gerarHead(cfg, { siteUrl: urlDoSite(env), caminho, base: config.base })}\n    ${FIM}`,
    );

  return {
    name: 'oficina-html',
    async configResolved(c) {
      config = c;
      env = loadEnv(c.mode, c.root, 'VITE_');
      [oficinas, gerarHead] = await Promise.all([carregarOficinas(), carregarGerarHead()]);
      const slug = env.VITE_OFICINA;
      if (slug && !oficinas.some((o) => o.slug === slug)) {
        throw new Error(`VITE_OFICINA="${slug}" não existe em src/config/oficinas/`);
      }
    },
    transformIndexHtml(html) {
      const slug = env.VITE_OFICINA || env.VITE_OFICINA_PADRAO;
      const cfg = oficinas.find((o) => o.slug === slug);
      return cfg ? injetar(html, cfg, '/') : html;
    },
    async writeBundle() {
      if (env.VITE_OFICINA) return; // build dedicado: só o index.html
      const outDir = resolve(config.root, config.build.outDir);
      const html = await readFile(join(outDir, 'index.html'), 'utf8');
      for (const cfg of oficinas) {
        const dir = join(outDir, 'o', cfg.slug);
        await mkdir(dir, { recursive: true });
        await writeFile(join(dir, 'index.html'), injetar(html, cfg, `/o/${cfg.slug}/`));
      }
      config.logger.info(`oficina-html: ${oficinas.length} páginas geradas em /o/<slug>/`);
      if (!urlDoSite(env)) {
        config.logger.warn(
          'oficina-html: defina VITE_SITE_URL para o og:image funcionar no WhatsApp.',
        );
      }
    },
  };
}
