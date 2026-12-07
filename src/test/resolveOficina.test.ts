import { describe, expect, it } from 'vitest';
import { caminhoSemBase, resolveOficina } from '../config/resolveOficina';

const base = {
  hostname: 'orcamento.exemplo.com.br',
  pathname: '/',
  slugs: ['auto-center-silva', 'garagem-do-ze'],
};

describe('resolveOficina', () => {
  it('VITE_OFICINA tem prioridade', () => {
    expect(
      resolveOficina({ ...base, envSlug: 'garagem-do-ze', pathname: '/o/auto-center-silva' }),
    ).toEqual({
      slug: 'garagem-do-ze',
      origem: 'env',
    });
  });
  it('rota /o/<slug>', () => {
    expect(
      resolveOficina({ ...base, hostname: 'localhost', pathname: '/o/garagem-do-ze/' })?.slug,
    ).toBe('garagem-do-ze');
    expect(resolveOficina({ ...base, pathname: '/o/inexistente' })).toBeNull();
  });
  it('#slug no link', () => {
    expect(resolveOficina({ ...base, hash: '#garagem-do-ze' })?.slug).toBe('garagem-do-ze');
    expect(resolveOficina({ ...base, hash: '#xyz' })).toBeNull();
  });
  it('subdomínio igual ao slug ou mapeado', () => {
    expect(resolveOficina({ ...base, hostname: 'garagem-do-ze.exemplo.com.br' })?.slug).toBe(
      'garagem-do-ze',
    );
    expect(
      resolveOficina({
        ...base,
        hostname: 'silva.exemplo.com.br',
        subdominios: { silva: 'auto-center-silva' },
      }),
    ).toEqual({
      slug: 'auto-center-silva',
      origem: 'subdominio',
    });
  });
  it('ignora www, localhost e previews', () => {
    expect(resolveOficina({ ...base, hostname: 'www.exemplo.com.br' })).toBeNull();
    expect(resolveOficina({ ...base, hostname: 'garagem-do-ze.vercel.app' })).toBeNull();
    expect(resolveOficina({ ...base, hostname: '192.168.0.10' })).toBeNull();
  });
  it('usa a oficina padrão como último recurso', () => {
    expect(resolveOficina({ ...base, padraoSlug: 'garagem-do-ze' })?.origem).toBe('padrao');
  });
});

describe('caminhoSemBase', () => {
  it('remove a subpasta do início do caminho', () => {
    expect(caminhoSemBase('/agenda-oficina/o/x/', '/agenda-oficina/')).toBe('/o/x/');
    expect(caminhoSemBase('/agenda-oficina/', '/agenda-oficina/')).toBe('/');
    expect(caminhoSemBase('/agenda-oficina', '/agenda-oficina/')).toBe('/');
  });
  it('não mexe com base raiz, relativa ou prefixo parecido', () => {
    expect(caminhoSemBase('/o/x/', '/')).toBe('/o/x/');
    expect(caminhoSemBase('/o/x/', './')).toBe('/o/x/');
    expect(caminhoSemBase('/agenda-oficina2/o/x', '/agenda-oficina/')).toBe('/agenda-oficina2/o/x');
  });
});
