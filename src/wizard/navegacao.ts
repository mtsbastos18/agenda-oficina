import type { OficinaConfig } from '../config/types';
import { STEPS, type StepDef } from './steps';
import type { GrupoId, Respostas, StepId, WizardState } from './types';
import { etapaValida, type ContextoValidacao } from './validation';

export function etapasVisiveis(r: Respostas, cfg: OficinaConfig, steps = STEPS): StepDef[] {
  return steps.filter((s) => !s.isVisible || s.isVisible(r, cfg));
}

export function primeiraEtapaInvalida(
  r: Respostas,
  ctx: ContextoValidacao,
  steps = STEPS,
): StepId | null {
  const pendente = etapasVisiveis(r, ctx.cfg, steps).find(
    (s) => s.id !== 'revisao' && !etapaValida(s.id, r, ctx),
  );
  return pendente?.id ?? null;
}

/**
 * Próxima etapa. No fluxo "editar" (voltarParaRevisao), volta direto para a revisão,
 * a não ser que a edição tenha deixado outra etapa pendente (ex.: trocou o tipo → marca).
 */
export function proximaEtapa(
  state: WizardState,
  ctx: ContextoValidacao,
  steps = STEPS,
): StepId | null {
  const visiveis = etapasVisiveis(state.respostas, ctx.cfg, steps);
  if (state.voltarParaRevisao)
    return primeiraEtapaInvalida(state.respostas, ctx, steps) ?? 'revisao';
  const i = visiveis.findIndex((s) => s.id === state.stepId);
  return visiveis[i + 1]?.id ?? null;
}

export function etapaAnterior(
  state: WizardState,
  cfg: OficinaConfig,
  steps = STEPS,
): StepId | null {
  const visiveis = etapasVisiveis(state.respostas, cfg, steps);
  const i = visiveis.findIndex((s) => s.id === state.stepId);
  return i > 0 ? (visiveis[i - 1]?.id ?? null) : null;
}

export interface Progresso {
  /** 1-based */
  grupoAtual: number;
  totalGrupos: number;
  grupo: GrupoId;
  /** 0–1, avança também dentro do grupo. */
  fracao: number;
}

export function progresso(
  stepId: StepId,
  r: Respostas,
  cfg: OficinaConfig,
  steps = STEPS,
): Progresso {
  const visiveis = etapasVisiveis(r, cfg, steps);
  const grupos = [...new Set(visiveis.map((s) => s.grupo))];
  const atual = visiveis.find((s) => s.id === stepId) ?? visiveis[0]!;
  const gi = grupos.indexOf(atual.grupo);
  const doGrupo = visiveis.filter((s) => s.grupo === atual.grupo);
  const pos = doGrupo.findIndex((s) => s.id === atual.id);
  return {
    grupoAtual: gi + 1,
    totalGrupos: grupos.length,
    grupo: atual.grupo,
    fracao: (gi + (pos + 1) / doGrupo.length) / grupos.length,
  };
}
