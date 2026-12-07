import { describe, expect, it } from 'vitest';
import { celularValido, mascararTelefone, paraWhatsapp, telefoneValido } from '../lib/telefone';

describe('telefone', () => {
  it('mascara progressivamente', () => {
    expect(mascararTelefone('')).toBe('');
    expect(mascararTelefone('1')).toBe('(1');
    expect(mascararTelefone('119')).toBe('(11) 9');
    expect(mascararTelefone('1198765')).toBe('(11) 9876-5');
    expect(mascararTelefone('1134567890')).toBe('(11) 3456-7890');
    expect(mascararTelefone('11987654321')).toBe('(11) 98765-4321');
    expect(mascararTelefone('1198765432199')).toBe('(11) 98765-4321');
  });

  it('aceita número colado com +55', () => {
    expect(mascararTelefone('+55 11 98765-4321')).toBe('(11) 98765-4321');
    expect(celularValido('+55 11 98765-4321')).toBe(true);
  });

  it('valida celular e fixo', () => {
    expect(celularValido('(11) 98765-4321')).toBe(true);
    expect(celularValido('(11) 3456-7890')).toBe(false);
    expect(celularValido('(01) 98765-4321')).toBe(false);
    expect(celularValido('(11) 88765-4321')).toBe(false);
    expect(telefoneValido('(11) 3456-7890')).toBe(true);
    expect(telefoneValido('(11) 9876-543')).toBe(false);
  });

  it('converte para o formato do wa.me', () => {
    expect(paraWhatsapp('(11) 98765-4321')).toBe('5511987654321');
  });
});
