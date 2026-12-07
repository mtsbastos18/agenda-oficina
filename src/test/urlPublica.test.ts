import { describe, expect, it } from 'vitest';
import { urlPublica } from '../lib/urlPublica';

describe('urlPublica', () => {
  it('respeita o base do Vite', () => {
    expect(urlPublica('/oficinas/a/logo.svg', '/')).toBe('/oficinas/a/logo.svg');
    expect(urlPublica('/oficinas/a/logo.svg', './')).toBe('./oficinas/a/logo.svg');
    expect(urlPublica('https://cdn.x/logo.png', './')).toBe('https://cdn.x/logo.png');
  });
});
