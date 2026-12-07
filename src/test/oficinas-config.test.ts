import { readdirSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { OficinaConfig } from '../config/types';
import { icones } from '../lib/icones';
import { BRANCO, contraste, corTextoSobre } from '../lib/tema';

/** Garante que toda oficina nova esteja bem configurada antes do deploy. */
const dir = join(__dirname, '../config/oficinas');
const arquivos = readdirSync(dir).filter((f) => f.endsWith('.ts') && f !== 'index.ts');
const publico = join(__dirname, '../../public');

describe.each(arquivos)('oficina %s', (arquivo) => {
  it('tem config válida', async () => {
    const cfg: OficinaConfig = (await import(`../config/oficinas/${arquivo.replace('.ts', '')}.ts`))
      .default;

    expect(cfg.slug, 'slug deve ser igual ao nome do arquivo').toBe(arquivo.replace('.ts', ''));
    expect(cfg.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    expect(cfg.whatsapp, 'whatsapp: só dígitos, com 55 + DDD').toMatch(/^55[1-9]{2}9?\d{8}$/);
    if (cfg.guinchoWhatsapp) expect(cfg.guinchoWhatsapp).toMatch(/^55[1-9]{2}9?\d{8}$/);
    expect(cfg.mapsUrl).toMatch(/^https:\/\//);

    // Contraste AA: a primária é usada como texto/borda sobre branco (texto ≥ 4.5:1).
    expect(contraste(cfg.cores.primaria, BRANCO), 'primária sobre branco').toBeGreaterThanOrEqual(
      4.5,
    );
    for (const cor of [cfg.cores.primaria, cfg.cores.secundaria]) {
      expect(contraste(cor, corTextoSobre(cor)), `texto sobre ${cor}`).toBeGreaterThanOrEqual(4.5);
    }

    const ids = cfg.servicos.map((s) => s.id);
    expect(new Set(ids).size, 'ids de serviço repetidos').toBe(ids.length);
    for (const s of cfg.servicos) expect(Object.keys(icones)).toContain(s.icone);

    for (const h of cfg.horario) {
      expect(h.abre).toMatch(/^\d{2}:\d{2}$/);
      expect(h.fecha).toMatch(/^\d{2}:\d{2}$/);
    }

    // WhatsApp/Facebook não exibem SVG no preview do link.
    expect(cfg.ogImage, 'ogImage (1200x630 .jpg/.png) é obrigatório').toMatch(/\.(jpe?g|png)$/);

    for (const arquivoPublico of [cfg.logo, cfg.favicon, cfg.ogImage].filter(Boolean) as string[]) {
      expect(
        existsSync(join(publico, arquivoPublico)),
        `arquivo não encontrado: public${arquivoPublico}`,
      ).toBe(true);
    }
  });
});
