import { describe, expect, it } from 'vitest';
import { estadoInicial, wizardReducer } from '../wizard/reducer';
import { etapaAnterior, progresso, proximaEtapa } from '../wizard/navegacao';
import { STEPS } from '../wizard/steps';
import {
  carregarRascunho,
  chaveRascunho,
  salvarRascunho,
  VALIDADE_MS,
} from '../wizard/persistence';
import type { WizardState } from '../wizard/types';
import { oficinaTeste, respostasCompletas } from './fixtures';

const ctx = { cfg: oficinaTeste, hoje: new Date(2026, 11, 7) };

describe('wizardReducer', () => {
  it('mescla patches aninhados', () => {
    let s = estadoInicial();
    s = wizardReducer(s, { type: 'SET', patch: { veiculo: { tipo: 'carro' } } });
    s = wizardReducer(s, { type: 'SET', patch: { veiculo: { marca: 'Fiat' } } });
    expect(s.respostas.veiculo).toEqual({ tipo: 'carro', marca: 'Fiat' });
  });

  it('trocar o tipo de veículo limpa marca e motorização', () => {
    let s = estadoInicial();
    s = wizardReducer(s, { type: 'SET', patch: { veiculo: { tipo: 'carro', marca: 'Fiat' } } });
    s = wizardReducer(s, { type: 'SET', patch: { veiculo: { motorizacao: '1.0' } } });
    s = wizardReducer(s, { type: 'SET', patch: { veiculo: { tipo: 'moto' } } });
    expect(s.respostas.veiculo.marca).toBeUndefined();
    expect(s.respostas.veiculo.motorizacao).toBeUndefined();
  });

  it('marca dias em ordem, respeita o limite e "qualquer dia" limpa a lista', () => {
    let s = estadoInicial();
    for (const data of ['2026-12-10', '2026-12-08', '2026-12-09', '2026-12-11']) {
      s = wizardReducer(s, { type: 'TOGGLE_DIA', data, max: 3 });
    }
    expect(s.respostas.quando.dias).toEqual(['2026-12-08', '2026-12-09', '2026-12-10']);
    s = wizardReducer(s, { type: 'TOGGLE_DIA', data: '2026-12-09', max: 3 });
    expect(s.respostas.quando.dias).toEqual(['2026-12-08', '2026-12-10']);
    s = wizardReducer(s, { type: 'SET', patch: { quando: { qualquerDia: true } } });
    expect(s.respostas.quando).toMatchObject({ dias: [], qualquerDia: true });
    s = wizardReducer(s, { type: 'TOGGLE_DIA', data: '2026-12-08', max: 3 });
    expect(s.respostas.quando).toMatchObject({ dias: ['2026-12-08'], qualquerDia: false });
  });

  it('desmarcar um serviço remove seus sintomas', () => {
    let s = estadoInicial();
    s = wizardReducer(s, { type: 'TOGGLE_SERVICO', id: 'freios' });
    s = wizardReducer(s, { type: 'TOGGLE_SINTOMA', servico: 'freios', sintoma: 'Pedal baixo' });
    expect(s.respostas.sintomas).toEqual({ freios: ['Pedal baixo'] });
    s = wizardReducer(s, { type: 'TOGGLE_SINTOMA', servico: 'freios', sintoma: 'Pedal baixo' });
    expect(s.respostas.sintomas.freios).toEqual([]);
    s = wizardReducer(s, { type: 'TOGGLE_SERVICO', id: 'freios' });
    expect(s.respostas).toMatchObject({ servicos: [], sintomas: {} });
  });
});

describe('navegação', () => {
  const comRespostas = (
    stepId: WizardState['stepId'],
    extra: Partial<WizardState> = {},
  ): WizardState => ({
    ...estadoInicial(),
    respostas: respostasCompletas(),
    stepId,
    ...extra,
  });

  it('segue a ordem do array de etapas', () => {
    expect(proximaEtapa(comRespostas('tipo'), ctx)).toBe('marca');
    expect(proximaEtapa(comRespostas('dados'), ctx)).toBe('revisao');
    expect(proximaEtapa(comRespostas('revisao'), ctx)).toBeNull();
    expect(etapaAnterior(comRespostas('marca'), oficinaTeste)).toBe('tipo');
    expect(etapaAnterior(comRespostas('tipo'), oficinaTeste)).toBeNull();
  });

  it('no fluxo "editar" volta para a revisão', () => {
    expect(proximaEtapa(comRespostas('servicos', { voltarParaRevisao: true }), ctx)).toBe(
      'revisao',
    );
  });

  it('no fluxo "editar" passa por etapas que ficaram pendentes', () => {
    const s = comRespostas('tipo', { voltarParaRevisao: true });
    s.respostas.veiculo = { ...s.respostas.veiculo, tipo: 'moto', marca: undefined };
    expect(proximaEtapa(s, ctx)).toBe('marca');
  });

  it('respeita etapas condicionais (isVisible)', () => {
    const steps = STEPS.map((s) => (s.id === 'sintomas' ? { ...s, isVisible: () => false } : s));
    expect(proximaEtapa(comRespostas('servicos'), ctx, steps)).toBe('urgencia');
  });

  it('o total de etapas não muda conforme a pessoa responde', () => {
    expect(progresso('tipo', estadoInicial().respostas, oficinaTeste).totalGrupos).toBe(7);
  });

  it('calcula "Etapa X de Y" por grupo e a barra dentro do grupo', () => {
    const r = respostasCompletas();
    expect(progresso('tipo', r, oficinaTeste)).toMatchObject({ grupoAtual: 1, totalGrupos: 7 });
    expect(progresso('km', r, oficinaTeste)).toMatchObject({ grupoAtual: 1, fracao: 1 / 7 });
    expect(progresso('servicos', r, oficinaTeste).grupoAtual).toBe(2);
    expect(progresso('revisao', r, oficinaTeste)).toMatchObject({ grupoAtual: 7, fracao: 1 });
  });
});

describe('persistência', () => {
  function memoria() {
    const m = new Map<string, string>();
    return {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, v),
      removeItem: (k: string) => void m.delete(k),
      m,
    };
  }

  const state: WizardState = {
    ...estadoInicial(),
    stepId: 'urgencia',
    respostas: respostasCompletas(),
  };

  it('salva e restaura', () => {
    const st = memoria();
    salvarRascunho('teste', state, 1000, st);
    expect(carregarRascunho('teste', 2000, st)).toEqual(state);
  });

  it('descarta rascunho expirado, corrompido ou já enviado', () => {
    const st = memoria();
    salvarRascunho('teste', state, 0, st);
    expect(carregarRascunho('teste', VALIDADE_MS + 1, st)).toBeNull();
    st.setItem(chaveRascunho('teste'), '{quebrado');
    expect(carregarRascunho('teste', 0, st)).toBeNull();
    salvarRascunho('teste', { ...state, enviado: true }, 0, st);
    expect(carregarRascunho('teste', 0, st)).toBeNull();
  });

  it('não oferece "continuar" sem progresso real', () => {
    const st = memoria();
    salvarRascunho('teste', estadoInicial(), 0, st);
    expect(carregarRascunho('teste', 0, st)).toBeNull();
  });

  it('não quebra se o storage lançar erro', () => {
    const quebrado = {
      getItem: () => {
        throw new Error('SecurityError');
      },
      setItem: () => {
        throw new Error('QuotaExceeded');
      },
      removeItem: () => {
        throw new Error('x');
      },
    };
    expect(() => salvarRascunho('teste', state, 0, quebrado)).not.toThrow();
    expect(carregarRascunho('teste', 0, quebrado)).toBeNull();
  });

  it('separa rascunhos por oficina', () => {
    const st = memoria();
    salvarRascunho('a', state, 0, st);
    expect(carregarRascunho('b', 0, st)).toBeNull();
  });
});
