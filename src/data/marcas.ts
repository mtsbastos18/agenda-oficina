import type { TipoVeiculo } from '../config/types';

export const MARCA_OUTRA = 'Outra';

const CARROS = [
  'Chevrolet',
  'Fiat',
  'Volkswagen',
  'Toyota',
  'Hyundai',
  'Jeep',
  'Renault',
  'Honda',
  'Nissan',
  'Ford',
  'Peugeot',
  'Citroën',
  'Caoa Chery',
  'BYD',
  'GWM',
  'Mitsubishi',
  'Kia',
  'BMW',
  'Mercedes-Benz',
  'Audi',
  'Volvo',
  'Land Rover',
  'Suzuki',
  'RAM',
  'JAC',
];

const UTILITARIOS = [
  'Fiat',
  'Chevrolet',
  'Toyota',
  'Volkswagen',
  'Ford',
  'Mitsubishi',
  'Nissan',
  'Renault',
  'RAM',
  'Jeep',
  'Mercedes-Benz',
  'Iveco',
  'Hyundai',
  'Peugeot',
  'Citroën',
  'BYD',
  'GWM',
];

const MOTOS = [
  'Honda',
  'Yamaha',
  'Suzuki',
  'Kawasaki',
  'BMW',
  'Triumph',
  'Harley-Davidson',
  'Royal Enfield',
  'Shineray',
  'Haojue',
  'Dafra',
  'Kasinski',
  'Ducati',
  'KTM',
  'Bajaj',
];

export const MARCAS: Record<TipoVeiculo, string[]> = {
  carro: CARROS,
  utilitario: UTILITARIOS,
  moto: MOTOS,
};

/** Normaliza para busca: minúsculas e sem acento. */
export function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function filtrarMarcas(marcas: string[], busca: string): string[] {
  const q = normalizar(busca);
  if (!q) return marcas;
  return marcas.filter((m) => normalizar(m).includes(q));
}
