import type { OficinaConfig, ServicoConfig, TipoVeiculo } from '../config/types';

/** Serviços da oficina que fazem sentido para o tipo de veículo escolhido. */
export function servicosDisponiveis(cfg: OficinaConfig, tipo?: TipoVeiculo): ServicoConfig[] {
  return cfg.servicos.filter((s) => !tipo || !s.tiposVeiculo || s.tiposVeiculo.includes(tipo));
}
