import type { Respostas } from '../wizard/types';

/** Fora do MVP: consulta de veículo pela placa. */
export interface VehicleLookup {
  buscar(placa: string): Promise<Partial<Respostas['veiculo']> | null>;
}
