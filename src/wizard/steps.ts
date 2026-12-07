import type { OficinaConfig } from '../config/types';
import type { GrupoId, Respostas, StepId } from './types';

export interface StepDef {
  id: StepId;
  grupo: GrupoId;
  titulo: string;
  /** Escolha única: avança sozinho ao selecionar. */
  autoAdvance?: boolean;
  /** Etapas condicionais. Ausente = sempre visível. */
  isVisible?: (r: Respostas, cfg: OficinaConfig) => boolean;
}

export const GRUPOS: Record<GrupoId, string> = {
  veiculo: 'Veículo',
  servico: 'Serviço',
  sintomas: 'Sintomas',
  urgencia: 'Situação',
  quando: 'Disponibilidade',
  dados: 'Seus dados',
  revisao: 'Revisão',
};

/**
 * Ordem do fluxo. Para adicionar/remover uma etapa: edite este array, o validador
 * em validation.ts e o componente em src/steps/index.ts.
 */
export const STEPS: StepDef[] = [
  { id: 'tipo', grupo: 'veiculo', titulo: 'Qual é o seu veículo?', autoAdvance: true },
  { id: 'marca', grupo: 'veiculo', titulo: 'Qual a marca?', autoAdvance: true },
  { id: 'modeloAno', grupo: 'veiculo', titulo: 'Modelo, motor e ano' },
  { id: 'km', grupo: 'veiculo', titulo: 'Quilometragem aproximada', autoAdvance: true },
  { id: 'servicos', grupo: 'servico', titulo: 'Do que o veículo precisa?' },
  // Sempre visível (tem o campo livre). Exemplo de etapa condicional:
  // isVisible: (r, cfg) => r.servicos.some((id) => cfg.servicos.find((s) => s.id === id)?.sintomas.length)
  { id: 'sintomas', grupo: 'sintomas', titulo: 'O que você está percebendo?' },
  { id: 'urgencia', grupo: 'urgencia', titulo: 'Como o veículo está agora?', autoAdvance: true },
  { id: 'quando', grupo: 'quando', titulo: 'Quando você pode trazer o veículo?' },
  { id: 'dados', grupo: 'dados', titulo: 'Seus dados para contato' },
  { id: 'revisao', grupo: 'revisao', titulo: 'Confira sua solicitação' },
];
