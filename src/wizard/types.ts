import type { TipoVeiculo } from '../config/types';

export type FaixaKm = 'ate30' | '30a80' | '80a150' | 'mais150' | 'naosei';
export type Urgencia = 'normal' | 'com_problema' | 'parado';
export type Turno = 'manha' | 'tarde' | 'tanto_faz';
export type PreferenciaContato = 'whatsapp' | 'ligacao';

export interface Respostas {
  veiculo: {
    tipo?: TipoVeiculo;
    /** Nome da marca, ou "Outra" */
    marca?: string;
    marcaOutra?: string;
    modelo?: string;
    /** Motorização informada pelo cliente (ex.: "1.0 Turbo", "2.0 Diesel", "160cc"). Opcional. */
    motorizacao?: string;
    ano?: number;
    km?: FaixaKm;
  };
  servicos: string[];
  /** serviçoId → sintomas marcados */
  sintomas: Record<string, string[]>;
  descricao: string;
  urgencia?: Urgencia;
  /** Disponibilidade para levar o veículo; a oficina confirma o horário. */
  quando: {
    /** Datas ISO (aaaa-mm-dd) em que a pessoa pode levar o veículo — até 3. */
    dias: string[];
    /** "Qualquer dia serve": dispensa a escolha de dias. */
    qualquerDia?: boolean;
    turno?: Turno;
  };
  contato: { nome: string; whatsapp: string; preferencia?: PreferenciaContato };
  /**
   * Reservado (fora do MVP): fotos/vídeos do problema.
   * Ver src/futuro/anexos.ts
   */
  anexos?: never;
}

export type StepId =
  | 'tipo'
  | 'marca'
  | 'modeloAno'
  | 'km'
  | 'servicos'
  | 'sintomas'
  | 'urgencia'
  | 'quando'
  | 'dados'
  | 'revisao';

export type GrupoId =
  'veiculo' | 'servico' | 'sintomas' | 'urgencia' | 'quando' | 'dados' | 'revisao';

export interface WizardState {
  stepId: StepId;
  respostas: Respostas;
  /** Quando true, "continuar" volta para a revisão (fluxo "editar"). */
  voltarParaRevisao: boolean;
  /** A solicitação já foi enviada pelo WhatsApp (mostra a tela de obrigado). */
  enviado: boolean;
}

export type Erros = Partial<Record<string, string>>;

type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type RespostasPatch = DeepPartial<Omit<Respostas, 'servicos' | 'sintomas' | 'quando'>> & {
  /** Dias mudam só pela ação TOGGLE_DIA. */
  quando?: Partial<Omit<Respostas['quando'], 'dias'>>;
};
