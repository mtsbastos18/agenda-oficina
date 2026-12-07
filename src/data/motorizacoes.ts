import type { TipoVeiculo } from '../config/types';

/** Atalhos de preenchimento do campo Motorização (o campo continua livre). */
export const SUGESTOES_MOTORIZACAO: Record<TipoVeiculo, string[]> = {
  carro: [
    '1.0',
    '1.0 Turbo',
    '1.3',
    '1.4',
    '1.6',
    '1.8',
    '2.0',
    '2.0 Turbo',
    'Elétrico',
    'Híbrido',
  ],
  utilitario: ['1.3', '1.4', '1.6', '1.8', '2.0', '2.2 Diesel', '2.8 Diesel', '3.0 Diesel'],
  moto: ['125cc', '150cc', '160cc', '190cc', '250cc', '300cc', '500cc+', 'Elétrica'],
};
