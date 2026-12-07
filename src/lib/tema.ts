/** Utilitários de cor para aplicar o tema da oficina e garantir contraste WCAG AA. */

export function hexParaRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '');
  const cheio = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  if (!/^[0-9a-f]{6}$/i.test(cheio)) throw new Error(`Cor inválida: ${hex}`);
  const n = parseInt(cheio, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function luminancia(hex: string): number {
  const [r, g, b] = hexParaRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x) as [number, number];
  return (l1 + 0.05) / (l2 + 0.05);
}

export const BRANCO = '#ffffff';
export const ESCURO = '#111827';

/** Escolhe texto branco ou escuro, o que tiver mais contraste sobre o fundo. */
export function corTextoSobre(fundo: string): string {
  return contraste(fundo, BRANCO) >= contraste(fundo, ESCURO) ? BRANCO : ESCURO;
}

export function variaveisTema(cores: {
  primaria: string;
  secundaria: string;
}): Record<string, string> {
  return {
    '--cor-primaria': cores.primaria,
    '--cor-primaria-texto': corTextoSobre(cores.primaria),
    '--cor-secundaria': cores.secundaria,
    '--cor-secundaria-texto': corTextoSobre(cores.secundaria),
  };
}

export function aplicarTema(
  cores: { primaria: string; secundaria: string },
  el = document.documentElement,
) {
  for (const [k, v] of Object.entries(variaveisTema(cores))) el.style.setProperty(k, v);
}
