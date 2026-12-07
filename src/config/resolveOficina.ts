export type OrigemOficina = 'env' | 'rota' | 'subdominio' | 'padrao';

export interface ResolucaoOficina {
  slug: string;
  origem: OrigemOficina;
}

export interface EntradaResolucao {
  /** VITE_OFICINA */
  envSlug?: string;
  /** VITE_OFICINA_PADRAO */
  padraoSlug?: string;
  hostname: string;
  pathname: string;
  /** location.hash, ex.: "#garagem-do-ze" (útil onde não há rotas, ex.: preview hospedado). */
  hash?: string;
  slugs: readonly string[];
  /** subdomínio → slug, vindo do campo `subdominios` das configs. */
  subdominios?: Record<string, string>;
}

const ROTA = /^\/o\/([a-z0-9-]+)\/?/i;

/** Hosts onde o primeiro rótulo não é subdomínio de oficina. */
function primeiroRotulo(hostname: string): string | null {
  if (/^(localhost|\d+\.\d+\.\d+\.\d+)$/.test(hostname)) return null;
  const partes = hostname.toLowerCase().split('.');
  // Precisa de pelo menos sub.dominio.tld; ignora "www" e previews da Vercel/Netlify.
  if (partes.length < 3) return null;
  const [rotulo] = partes;
  if (!rotulo || rotulo === 'www') return null;
  if (hostname.endsWith('.vercel.app') || hostname.endsWith('.netlify.app')) return null;
  return rotulo;
}

/**
 * Decide qual oficina exibir. Ordem: VITE_OFICINA → rota /o/<slug> → subdomínio → padrão.
 * Função pura para ser testável.
 */
export function resolveOficina(e: EntradaResolucao): ResolucaoOficina | null {
  if (e.envSlug) return e.slugs.includes(e.envSlug) ? { slug: e.envSlug, origem: 'env' } : null;

  const rota = ROTA.exec(e.pathname)?.[1]?.toLowerCase();
  if (rota) return e.slugs.includes(rota) ? { slug: rota, origem: 'rota' } : null;

  const hash = e.hash?.replace(/^#/, '').toLowerCase();
  if (hash && e.slugs.includes(hash)) return { slug: hash, origem: 'rota' };

  const sub = primeiroRotulo(e.hostname);
  if (sub) {
    if (e.slugs.includes(sub)) return { slug: sub, origem: 'subdominio' };
    const mapeado = e.subdominios?.[sub];
    if (mapeado && e.slugs.includes(mapeado)) return { slug: mapeado, origem: 'subdominio' };
  }

  if (e.padraoSlug && e.slugs.includes(e.padraoSlug))
    return { slug: e.padraoSlug, origem: 'padrao' };
  return null;
}

/**
 * Tira o `base` do Vite do início do caminho, para a rota funcionar em subpasta:
 * ("/agenda-oficina/o/x/", "/agenda-oficina/") → "/o/x/".
 */
export function caminhoSemBase(pathname: string, base: string): string {
  if (!base.startsWith('/') || base === '/') return pathname;
  const prefixo = base.replace(/\/+$/, '');
  if (pathname === prefixo) return '/';
  return pathname.startsWith(`${prefixo}/`) ? pathname.slice(prefixo.length) : pathname;
}

/** Retorna o subdomínio candidato (se houver) — usado para decidir se vale carregar todas as configs. */
export function subdominioCandidato(hostname: string): string | null {
  return primeiroRotulo(hostname);
}
