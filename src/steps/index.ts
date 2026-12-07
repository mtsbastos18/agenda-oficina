import type { ComponentType } from 'react';
import type { StepId } from '../wizard/types';
import { Dados } from './Dados';
import { Km } from './Km';
import { Marca } from './Marca';
import { ModeloAno } from './ModeloAno';
import { Quando } from './Quando';
import { Revisao } from './Revisao';
import { Servicos } from './Servicos';
import { Sintomas } from './Sintomas';
import { TipoVeiculo } from './TipoVeiculo';
import type { StepProps } from './types';
import { Urgencia } from './Urgencia';

/** Componente de cada etapa. A ordem do fluxo fica em src/wizard/steps.ts. */
export const COMPONENTES: Record<StepId, ComponentType<StepProps>> = {
  tipo: TipoVeiculo,
  marca: Marca,
  modeloAno: ModeloAno,
  km: Km,
  servicos: Servicos,
  sintomas: Sintomas,
  urgencia: Urgencia,
  quando: Quando,
  dados: Dados,
  revisao: Revisao,
};
