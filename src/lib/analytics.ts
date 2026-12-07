/**
 * Camada fina de eventos. Funciona sem nenhuma ferramenta instalada (no-op) e
 * repassa automaticamente para GA4 (gtag), Meta Pixel (fbq) e GTM (dataLayer) se existirem.
 */

export type NomeEvento =
  | 'oficina_carregada'
  | 'etapa_vista'
  | 'etapa_concluida'
  | 'progresso_retomado'
  | 'guincho_click'
  | 'agendamento_solicitado'
  | 'contato_direto'
  | 'como_chegar';

export type ParamsEvento = Record<string, string | number | boolean | undefined>;

type Ouvinte = (nome: NomeEvento, params: ParamsEvento) => void;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const ouvintes = new Set<Ouvinte>();
let contexto: ParamsEvento = {};

/** Parâmetros enviados em todo evento (ex.: slug da oficina). */
export function definirContexto(params: ParamsEvento) {
  contexto = { ...contexto, ...params };
}

/** Permite plugar outro destino (ex.: backend de leads no futuro). Retorna o "unsubscribe". */
export function ouvirEventos(fn: Ouvinte): () => void {
  ouvintes.add(fn);
  return () => ouvintes.delete(fn);
}

export function trackEvent(nome: NomeEvento, params: ParamsEvento = {}) {
  const dados = { ...contexto, ...params };
  try {
    if (typeof window !== 'undefined') {
      window.gtag?.('event', nome, dados);
      if (nome === 'agendamento_solicitado') window.fbq?.('track', 'Lead', dados);
      else window.fbq?.('trackCustom', nome, dados);
      window.dataLayer?.push({ event: nome, ...dados });
    }
    ouvintes.forEach((fn) => fn(nome, dados));
    if (import.meta.env.DEV) console.debug('[trackEvent]', nome, dados);
  } catch {
    // Analytics nunca pode quebrar o fluxo de agendamento.
  }
}
