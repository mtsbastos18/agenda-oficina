import {
  Activity,
  BatteryCharging,
  Bike,
  Car,
  CircleDot,
  CircleHelp,
  Cog,
  Cpu,
  Crosshair,
  Disc3,
  Droplet,
  Ellipsis,
  Fan,
  Gauge,
  Settings2,
  Snowflake,
  Truck,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react';

/**
 * Mapa fechado de ícones disponíveis para as configs de oficina.
 * Importar só o que é usado mantém o bundle pequeno (tree-shaking).
 */
export const icones = {
  activity: Activity,
  bateria: BatteryCharging,
  moto: Bike,
  carro: Car,
  pneu: CircleDot,
  duvida: CircleHelp,
  engrenagem: Cog,
  chip: Cpu,
  alvo: Crosshair,
  disco: Disc3,
  oleo: Droplet,
  outro: Ellipsis,
  ventilador: Fan,
  medidor: Gauge,
  ajustes: Settings2,
  ar: Snowflake,
  utilitario: Truck,
  chave: Wrench,
  raio: Zap,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof icones;
