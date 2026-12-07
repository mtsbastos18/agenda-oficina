/**
 * Resolve caminhos de `public/` (ex.: "/oficinas/x/logo.svg") respeitando o `base` do Vite.
 * Com base "/" nada muda; com base "./" (hospedagem em subpasta) vira relativo.
 */
export function urlPublica(caminho: string, base: string = import.meta.env.BASE_URL): string {
  if (/^(https?:|data:|blob:)/.test(caminho) || !caminho.startsWith('/')) return caminho;
  return `${base.replace(/\/$/, '')}${caminho}`;
}
