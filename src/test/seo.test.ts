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
