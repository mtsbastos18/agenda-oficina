import { describe, expect, it } from 'vitest';
import { gerarHead, schemaAutoRepair } from '../lib/seo';
import { oficinaTeste } from './fixtures';

describe('seo', () => {
  it('gera título, OG e JSON-LD AutoRepair', () => {
    const head = gerarHead(oficinaTeste, { siteUrl: 'https://exemplo.com', caminho: '/o/teste/' });
    expect(head).toContain('<title>Agende sua avaliação · Oficina Teste</title>');
    expect(head).toContain(
      '<meta property="og:title" content="Agende sua avaliação · Oficina Teste" />',
    );
    expect(head).toContain('<meta property="og:url" content="https://exemplo.com/o/teste/" />');
    expect(head).toContain('"@type":"AutoRepair"');
  });

  it('mantém a subpasta nas URLs absolutas e no favicon', () => {
    const head = gerarHead(oficinaTeste, {
      siteUrl: 'https://biomacode.com.br/agenda-oficina',
      caminho: '/o/teste/',
      base: '/agenda-oficina/',
    });
    expect(head).toContain('content="https://biomacode.com.br/agenda-oficina/o/teste/"');
    expect(head).toContain(
      `content="https://biomacode.com.br/agenda-oficina${oficinaTeste.ogImage ?? oficinaTeste.logo}"`,
    );
    expect(head).toContain(`<link rel="icon" href="/agenda-oficina${oficinaTeste.favicon}" />`);
  });

  it('escapa conteúdo perigoso', () => {
    const cfg = { ...oficinaTeste, nome: 'A "B" </script><script>x' };
    const head = gerarHead(cfg);
    expect(head).not.toContain('</script><script>x');
    expect(head).toContain('&quot;B&quot;');
  });

  it('mapeia horários para o schema.org', () => {
    const s = schemaAutoRepair(oficinaTeste) as {
      openingHoursSpecification: { dayOfWeek: string[] }[];
    };
    expect(s.openingHoursSpecification[0]?.dayOfWeek).toContain('Monday');
  });
});
