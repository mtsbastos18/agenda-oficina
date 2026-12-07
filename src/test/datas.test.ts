import { describe, expect, it } from 'vitest';
import { formatarDiaMensagem, proximosDiasAbertos, rotuloDia, turnosDoDia } from '../lib/datas';
import { oficinaTeste } from './fixtures';

const horario = oficinaTeste.horario; // seg–sex 08–18, sáb 08–12

describe('proximosDiasAbertos', () => {
  it('pula domingo e inclui hoje se ainda dá tempo', () => {
    const sexta10h = new Date(2026, 11, 11, 10, 0);
    expect(proximosDiasAbertos(horario, sexta10h, 4)).toEqual([
      '2026-12-11',
      '2026-12-12',
      '2026-12-14',
      '2026-12-15',
    ]);
  });
  it('não inclui hoje faltando menos de 1h para fechar', () => {
    const sabado1130 = new Date(2026, 11, 12, 11, 30);
    expect(proximosDiasAbertos(horario, sabado1130, 1)).toEqual(['2026-12-14']);
  });
  it('respeita a janela máxima', () => {
    expect(proximosDiasAbertos(horario, new Date(2026, 11, 7, 9), 100, 7)).toHaveLength(7);
  });
});

describe('rótulos de dia', () => {
  it('Hoje / Amanhã / dia da semana', () => {
    const agora = new Date(2026, 11, 7, 9);
    expect(rotuloDia('2026-12-07', agora)).toEqual({ semana: 'Hoje', dia: '7', mes: 'dez' });
    expect(rotuloDia('2026-12-08', agora).semana).toBe('Amanhã');
    expect(rotuloDia('2026-12-10', agora).semana).toBe('Qui');
    expect(formatarDiaMensagem('2026-12-12')).toBe('sáb 12/12');
  });
  it('turnos do dia', () => {
    expect(turnosDoDia({ dias: ['sab'], abre: '08:00', fecha: '12:00' })).toEqual({
      manha: true,
      tarde: false,
    });
    expect(turnosDoDia({ dias: ['seg'], abre: '13:00', fecha: '19:00' })).toEqual({
      manha: false,
      tarde: true,
    });
  });
});
