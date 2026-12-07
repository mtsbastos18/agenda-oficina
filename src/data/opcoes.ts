import type { TipoVeiculo } from '../config/types';
import type { FaixaKm, PreferenciaContato, Turno, Urgencia } from '../wizard/types';

export const TIPOS_VEICULO: Record<TipoVeiculo, string> = {
  carro: 'Carro',
  moto: 'Moto',
  utilitario: 'Utilitário / caminhonete',
};

export const FAIXAS_KM: Record<FaixaKm, string> = {
  ate30: 'Até 30 mil km',
  '30a80': '30 a 80 mil km',
  '80a150': '80 a 150 mil km',
  mais150: 'Mais de 150 mil km',
  naosei: 'Não sei',
};

export const URGENCIAS: Record<Urgencia, { titulo: string; descricao: string }> = {
  normal: { titulo: 'Rodando normalmente', descricao: 'Quero agendar com calma' },
  com_problema: { titulo: 'Rodando com problema', descricao: 'Funciona, mas algo não está certo' },
  parado: { titulo: 'Parado', descricao: 'Não anda / precisa de guincho' },
};

export const TURNOS: Record<Turno, string> = {
  manha: 'Manhã',
  tarde: 'Tarde',
  tanto_faz: 'Tanto faz',
};

export const PREFERENCIAS_CONTATO: Record<PreferenciaContato, string> = {
  whatsapp: 'WhatsApp',
  ligacao: 'Ligação',
};
