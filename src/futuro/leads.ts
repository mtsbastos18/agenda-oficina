import type { OficinaConfig } from '../config/types';
import type { Respostas } from '../wizard/types';

/** Fora do MVP: destino para salvar o lead além do WhatsApp (ex.: Supabase + painel da oficina). */
export interface Lead {
  oficinaSlug: string;
  respostas: Respostas;
  mensagem: string;
  criadoEm: string;
  origem: { url: string; utm?: Record<string, string> };
}

export interface LeadSink {
  salvar(lead: Lead, cfg: OficinaConfig): Promise<void>;
}

/** Implementação atual: nada a salvar, o WhatsApp é o "backend". */
export const semBackend: LeadSink = { salvar: async () => {} };
