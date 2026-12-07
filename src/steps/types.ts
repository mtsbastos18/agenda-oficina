import type { Dispatch } from 'react';
import type { OficinaConfig } from '../config/types';
import type { WizardAction } from '../wizard/reducer';
import type { Erros, Respostas, RespostasPatch } from '../wizard/types';

export interface StepProps {
  r: Respostas;
  cfg: OficinaConfig;
  dispatch: Dispatch<WizardAction>;
  /** Erros da etapa — só preenchido depois de uma tentativa de avançar. */
  erros: Erros;
  /** Atualiza respostas; com avancar=true segue para a próxima etapa se a etapa ficar válida. */
  definir: (patch: RespostasPatch, opcoes?: { avancar?: boolean }) => void;
  avancar: () => void;
}
