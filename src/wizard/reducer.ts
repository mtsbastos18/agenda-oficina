import type { Respostas, RespostasPatch, StepId, WizardState } from './types';

export function respostasIniciais(): Respostas {
  return {
    veiculo: {},
    servicos: [],
    sintomas: {},
    descricao: '',
    quando: { dias: [] },
    contato: { nome: '', whatsapp: '', preferencia: 'whatsapp' },
  };
}

export function estadoInicial(primeiraEtapa: StepId = 'tipo'): WizardState {
  return {
    stepId: primeiraEtapa,
    respostas: respostasIniciais(),
    voltarParaRevisao: false,
    enviado: false,
  };
}

export type WizardAction =
  | { type: 'SET'; patch: RespostasPatch }
  | { type: 'TOGGLE_SERVICO'; id: string }
  | { type: 'TOGGLE_SINTOMA'; servico: string; sintoma: string }
  /** Marca/desmarca um dia de disponibilidade (respeitando o limite). */
  | { type: 'TOGGLE_DIA'; data: string; max: number }
  /** Vai para uma etapa (a ordem/visibilidade é decidida em navegacao.ts). */
  | { type: 'IR_PARA'; stepId: StepId; voltarParaRevisao?: boolean }
  | { type: 'ENVIADO' }
  | { type: 'RESTAURAR'; state: WizardState }
  | { type: 'REINICIAR'; primeiraEtapa?: StepId };

function mesclar(r: Respostas, p: RespostasPatch): Respostas {
  const veiculo = { ...r.veiculo, ...p.veiculo };
  // Trocar o tipo de veículo invalida a marca (as listas são diferentes).
  if (p.veiculo?.tipo && p.veiculo.tipo !== r.veiculo.tipo && !('marca' in p.veiculo)) {
    delete veiculo.marca;
    delete veiculo.marcaOutra;
    delete veiculo.motorizacao;
  }
  const quando = { ...r.quando, ...p.quando };
  // "Qualquer dia" substitui a escolha de dias.
  if (p.quando?.qualquerDia) quando.dias = [];

  return {
    ...r,
    ...p,
    veiculo,
    quando,
    contato: { ...r.contato, ...p.contato },
  } as Respostas;
}

export function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'SET':
      return { ...state, respostas: mesclar(state.respostas, action.patch) };

    case 'TOGGLE_SERVICO': {
      const { servicos, sintomas } = state.respostas;
      const marcado = servicos.includes(action.id);
      const novosSintomas = { ...sintomas };
      if (marcado) delete novosSintomas[action.id];
      return {
        ...state,
        respostas: {
          ...state.respostas,
          servicos: marcado ? servicos.filter((s) => s !== action.id) : [...servicos, action.id],
          sintomas: novosSintomas,
        },
      };
    }

    case 'TOGGLE_SINTOMA': {
      const atuais = state.respostas.sintomas[action.servico] ?? [];
      const proximos = atuais.includes(action.sintoma)
        ? atuais.filter((s) => s !== action.sintoma)
        : [...atuais, action.sintoma];
      return {
        ...state,
        respostas: {
          ...state.respostas,
          sintomas: { ...state.respostas.sintomas, [action.servico]: proximos },
        },
      };
    }

    case 'TOGGLE_DIA': {
      const atuais = state.respostas.quando.dias;
      const marcado = atuais.includes(action.data);
      if (!marcado && atuais.length >= action.max) return state;
      const dias = marcado
        ? atuais.filter((d) => d !== action.data)
        : [...atuais, action.data].sort();
      return {
        ...state,
        respostas: {
          ...state.respostas,
          quando: { ...state.respostas.quando, dias, qualquerDia: false },
        },
      };
    }

    case 'IR_PARA':
      return {
        ...state,
        stepId: action.stepId,
        voltarParaRevisao: action.voltarParaRevisao ?? state.voltarParaRevisao,
      };

    case 'ENVIADO':
      return { ...state, enviado: true };

    case 'RESTAURAR':
      return { ...action.state, enviado: false };

    case 'REINICIAR':
      return estadoInicial(action.primeiraEtapa);
  }
}
