import { respostasIniciais } from './reducer';
import { STEPS } from './steps';
import type { WizardState } from './types';

/** Suba a versão quando o formato de Respostas mudar de forma incompatível. */
export const VERSAO_RASCUNHO = 2;
export const VALIDADE_MS = 7 * 24 * 60 * 60 * 1000;

interface Rascunho {
  v: number;
  salvoEm: number;
  state: WizardState;
}

type Armazenamento = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

function storagePadrao(): Armazenamento | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // Safari privado / cookies bloqueados
  }
}

export const chaveRascunho = (slug: string) => `orcamento:${slug}:v${VERSAO_RASCUNHO}`;

export function salvarRascunho(
  slug: string,
  state: WizardState,
  agora = Date.now(),
  storage = storagePadrao(),
) {
  if (!storage) return;
  try {
    const rascunho: Rascunho = { v: VERSAO_RASCUNHO, salvoEm: agora, state };
    storage.setItem(chaveRascunho(slug), JSON.stringify(rascunho));
  } catch {
    // Cota cheia ou storage indisponível: o fluxo continua sem salvar.
  }
}

export function apagarRascunho(slug: string, storage = storagePadrao()) {
  try {
    storage?.removeItem(chaveRascunho(slug));
  } catch {
    /* ignora */
  }
}

/** Há algo além do estado inicial que valha oferecer "continuar de onde parou"? */
export function temProgresso(state: WizardState): boolean {
  const r = state.respostas;
  return Boolean(r.veiculo.tipo) || r.servicos.length > 0 || state.stepId !== STEPS[0]?.id;
}

export function carregarRascunho(
  slug: string,
  agora = Date.now(),
  storage = storagePadrao(),
): WizardState | null {
  if (!storage) return null;
  try {
    const bruto = storage.getItem(chaveRascunho(slug));
    if (!bruto) return null;
    const r = JSON.parse(bruto) as Partial<Rascunho>;
    const s = r.state;
    const valido =
      r.v === VERSAO_RASCUNHO &&
      typeof r.salvoEm === 'number' &&
      agora - r.salvoEm < VALIDADE_MS &&
      s &&
      STEPS.some((st) => st.id === s.stepId) &&
      s.respostas &&
      Array.isArray(s.respostas.servicos);
    if (!valido || s.enviado) {
      apagarRascunho(slug, storage);
      return null;
    }
    const inicial = respostasIniciais();
    const state: WizardState = {
      stepId: s.stepId,
      voltarParaRevisao: Boolean(s.voltarParaRevisao),
      enviado: false,
      respostas: {
        ...inicial,
        ...s.respostas,
        veiculo: { ...inicial.veiculo, ...s.respostas.veiculo },
        quando: {
          ...inicial.quando,
          ...s.respostas.quando,
          dias: [...(s.respostas.quando?.dias ?? [])],
        },
        contato: { ...inicial.contato, ...s.respostas.contato },
        sintomas: { ...s.respostas.sintomas },
      },
    };
    return temProgresso(state) ? state : null;
  } catch {
    return null;
  }
}
