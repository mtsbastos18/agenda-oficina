import type { OficinaConfig } from '../types';

/**
 * Registro automático: todo arquivo `src/config/oficinas/<slug>.ts` com `export default`
 * vira uma oficina. Cada config é carregada sob demanda (chunk próprio).
 */
const modulos = import.meta.glob<{ default: OficinaConfig }>(['./*.ts', '!./index.ts']);

const porSlug = new Map(
  Object.entries(modulos).map(([caminho, carregar]) => [caminho.slice(2, -3), carregar] as const),
);

export const SLUGS_OFICINAS: readonly string[] = [...porSlug.keys()];

export async function carregarOficina(slug: string): Promise<OficinaConfig | null> {
  const carregar = porSlug.get(slug);
  if (!carregar) return null;
  return (await carregar()).default;
}

export async function carregarTodas(): Promise<OficinaConfig[]> {
  return Promise.all([...porSlug.values()].map(async (c) => (await c()).default));
}
