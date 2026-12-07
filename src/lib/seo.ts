import type { DiaSemana, OficinaConfig } from '../config/types';
import { urlPublica } from './urlPublica';

/**
 * Gera as tags de <head> de uma oficina. Usado:
 *  - no build (plugin do Vite), para que o preview do link no WhatsApp/Facebook já venha certo;
 *  - em runtime (aplicarSeoRuntime), para título/favicon/cor quando a oficina vem pela rota.
 */

const DIAS_SCHEMA: Record<DiaSemana, string> = {
  seg: 'Monday',
  ter: 'Tuesday',
  qua: 'Wednesday',
  qui: 'Thursday',
  sex: 'Friday',
  sab: 'Saturday',
  dom: 'Sunday',
};

export function tituloPagina(cfg: OficinaConfig): string {
  return `Agende sua avaliação · ${cfg.nome}`;
}

export function descricaoPagina(cfg: OficinaConfig): string {
  return cfg.descricao ?? `Agende uma avaliação na ${cfg.nome} em 1 minuto, direto pelo WhatsApp.`;
}

function absoluta(caminho: string, siteUrl?: string): string {
  if (!siteUrl || /^https?:\/\//.test(caminho)) return caminho;
  // Concatena (em vez de new URL) para não perder a subpasta, ex.: https://x.com.br/agenda-oficina
  return `${siteUrl.replace(/\/+$/, '')}/${caminho.replace(/^\/+/, '')}`;
}

export function schemaAutoRepair(cfg: OficinaConfig, siteUrl?: string): Record<string, unknown> {
  const e = cfg.endereco;
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRepair',
    name: cfg.nome,
    description: descricaoPagina(cfg),
    image: absoluta(cfg.ogImage ?? cfg.logo, siteUrl),
    logo: absoluta(cfg.logo, siteUrl),
    telephone: cfg.telefone ?? `+${cfg.whatsapp}`,
    hasMap: cfg.mapsUrl,
    address: {
      '@type': 'PostalAddress',
      streetAddress: e.logradouro,
      addressLocality: e.cidade,
      addressRegion: e.uf,
      postalCode: e.cep,
      addressCountry: 'BR',
    },
    ...(cfg.geo && {
      geo: { '@type': 'GeoCoordinates', latitude: cfg.geo.lat, longitude: cfg.geo.lng },
    }),
    openingHoursSpecification: cfg.horario.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: h.dias.map((d) => DIAS_SCHEMA[d]),
      opens: h.abre,
      closes: h.fecha,
    })),
    ...(cfg.instagram && { sameAs: [`https://instagram.com/${cfg.instagram}`] }),
    makesOffer: cfg.servicos
      .filter((s) => s.id !== 'outro')
      .map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.nome } })),
  };
}

const escAttr = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** JSON seguro dentro de <script>: impede "</script>" de fechar a tag. */
const jsonSeguro = (v: unknown) => JSON.stringify(v).replace(/</g, '\\u003c');

export interface OpcoesHead {
  siteUrl?: string;
  /** Caminho da página, ex.: /o/garagem-do-ze/ */
  caminho?: string;
  /** `base` do Vite, para o favicon em hospedagem por subpasta. */
  base?: string;
}

export function gerarHead(
  cfg: OficinaConfig,
  { siteUrl, caminho = '/', base = '/' }: OpcoesHead = {},
): string {
  const favicon = escAttr(urlPublica(cfg.favicon, base));
  const titulo = escAttr(tituloPagina(cfg));
  const desc = escAttr(descricaoPagina(cfg));
  const imagem = escAttr(absoluta(cfg.ogImage ?? cfg.logo, siteUrl));
  const tags = [
    `<title>${titulo}</title>`,
    `<meta name="description" content="${desc}" />`,
    `<meta name="theme-color" content="${escAttr(cfg.cores.primaria)}" />`,
    `<link rel="icon" href="${favicon}" />`,
    `<link rel="apple-touch-icon" href="${favicon}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="pt_BR" />`,
    `<meta property="og:site_name" content="${escAttr(cfg.nome)}" />`,
    `<meta property="og:title" content="${titulo}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:image" content="${imagem}" />`,
    siteUrl ? `<meta property="og:url" content="${escAttr(absoluta(caminho, siteUrl))}" />` : '',
    siteUrl ? `<link rel="canonical" href="${escAttr(absoluta(caminho, siteUrl))}" />` : '',
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${jsonSeguro(schemaAutoRepair(cfg, siteUrl))}</script>`,
  ];
  return tags.filter(Boolean).join('\n    ');
}

/** Atualiza o essencial no navegador (útil no modo rota em dev e no modo subdomínio). */
export function aplicarSeoRuntime(cfg: OficinaConfig) {
  document.title = tituloPagina(cfg);
  const setAttr = (seletor: string, criar: () => HTMLElement, attr: string, valor: string) => {
    let el = document.head.querySelector(seletor);
    if (!el) {
      el = criar();
      document.head.appendChild(el);
    }
    el.setAttribute(attr, valor);
  };
  setAttr(
    'link[rel="icon"]',
    () => Object.assign(document.createElement('link'), { rel: 'icon' }),
    'href',
    urlPublica(cfg.favicon),
  );
  setAttr(
    'meta[name="theme-color"]',
    () => Object.assign(document.createElement('meta'), { name: 'theme-color' }),
    'content',
    cfg.cores.primaria,
  );
  setAttr(
    'meta[name="description"]',
    () => Object.assign(document.createElement('meta'), { name: 'description' }),
    'content',
    descricaoPagina(cfg),
  );
}
