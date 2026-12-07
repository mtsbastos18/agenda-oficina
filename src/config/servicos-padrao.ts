import type { ServicoConfig } from './types';

/**
 * Catálogo base de serviços. Cada oficina escolhe quais usar com `servicosPadrao(...)`
 * e pode sobrescrever nome, ícone ou sintomas, ou criar serviços próprios.
 */
export const SERVICOS_PADRAO = {
  revisao: {
    id: 'revisao',
    nome: 'Revisão / troca de óleo',
    icone: 'oleo',
    sintomas: ['Passou da quilometragem da revisão', 'Luz do óleo acesa', 'Vazamento de óleo'],
  },
  freios: {
    id: 'freios',
    nome: 'Freios',
    icone: 'disco',
    sintomas: [
      'Barulho ao frear',
      'Pedal baixo ou mole',
      'Carro puxa para um lado ao frear',
      'Volante ou pedal tremendo',
      'Luz do freio acesa',
    ],
  },
  suspensao: {
    id: 'suspensao',
    nome: 'Suspensão',
    icone: 'activity',
    sintomas: [
      'Barulho em buracos / lombadas',
      'Carro balançando muito',
      'Pneu gastando irregular',
      'Direção dura ou com folga',
    ],
  },
  motor: {
    id: 'motor',
    nome: 'Motor',
    icone: 'engrenagem',
    sintomas: [
      'Perdendo força',
      'Fumaça no escapamento',
      'Esquentando / ponteiro alto',
      'Barulho estranho no motor',
      'Consumo alto de combustível',
    ],
  },
  embreagem: {
    id: 'embreagem',
    nome: 'Embreagem',
    icone: 'ajustes',
    sintomas: [
      'Pedal duro',
      'Marcha difícil de engatar',
      'Embreagem patinando',
      'Cheiro de queimado',
    ],
  },
  cambio: {
    id: 'cambio',
    nome: 'Câmbio',
    icone: 'medidor',
    sintomas: ['Trancos na troca de marcha', 'Marcha escapando', 'Barulho no câmbio', 'Vazamento'],
  },
  injecao: {
    id: 'injecao',
    nome: 'Injeção eletrônica',
    icone: 'chip',
    sintomas: [
      'Luz da injeção acesa',
      'Falhando / engasgando',
      'Marcha lenta irregular',
      'Demora para pegar',
    ],
  },
  eletrica: {
    id: 'eletrica',
    nome: 'Parte elétrica / bateria',
    icone: 'bateria',
    sintomas: [
      'Não dá partida',
      'Bateria descarregando',
      'Luzes ou faróis com problema',
      'Painel apagando',
    ],
  },
  ar: {
    id: 'ar',
    nome: 'Ar-condicionado',
    icone: 'ar',
    sintomas: ['Não gela', 'Cheiro ruim', 'Barulho ao ligar', 'Vazando água dentro do carro'],
    tiposVeiculo: ['carro', 'utilitario'],
  },
  alinhamento: {
    id: 'alinhamento',
    nome: 'Alinhamento e balanceamento',
    icone: 'pneu',
    sintomas: ['Carro puxando para um lado', 'Volante torto', 'Volante tremendo na estrada'],
  },
  diagnostico: {
    id: 'diagnostico',
    nome: 'Diagnóstico',
    descricao: 'Não sei o que é',
    icone: 'duvida',
    sintomas: [],
  },
  outro: {
    id: 'outro',
    nome: 'Outro serviço',
    icone: 'outro',
    sintomas: [],
  },
} satisfies Record<string, ServicoConfig>;

export type ServicoPadraoId = keyof typeof SERVICOS_PADRAO;

/** Seleciona serviços do catálogo na ordem informada. */
export function servicosPadrao(...ids: ServicoPadraoId[]): ServicoConfig[] {
  return ids.map((id) => ({ ...SERVICOS_PADRAO[id] }));
}
