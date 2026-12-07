import type { IconName } from '../lib/icones';

export type TipoVeiculo = 'carro' | 'moto' | 'utilitario';

export type DiaSemana = 'seg' | 'ter' | 'qua' | 'qui' | 'sex' | 'sab' | 'dom';

export interface ServicoConfig {
  /** Identificador estável (usado em preços, sintomas e analytics). */
  id: string;
  nome: string;
  /** Linha curta exibida no card (opcional). */
  descricao?: string;
  icone: IconName;
  /** Sintomas sugeridos. Vazio = só o campo livre na etapa de sintomas. */
  sintomas: string[];
  /** Restringe o serviço a alguns tipos de veículo. Ausente = todos. */
  tiposVeiculo?: TipoVeiculo[];
}

export interface HorarioFuncionamento {
  dias: DiaSemana[];
  /** "08:00" */
  abre: string;
  /** "18:00" */
  fecha: string;
}

export interface Endereco {
  logradouro: string;
  bairro: string;
  cidade: string;
  uf: string;
  cep: string;
}

export interface MensagensConfig {
  /** Primeira linha da mensagem. Use {oficina} para o nome. */
  saudacao?: string;
  /** Texto da tela de obrigado. */
  obrigado?: string;
  /** Aviso exibido quando o veículo está parado. */
  avisoParado?: string;
  /** Subtítulo da primeira tela. */
  boasVindas?: string;
}

export interface OficinaConfig {
  slug: string;
  nome: string;
  /** Caminho público, ex.: /oficinas/<slug>/logo.svg */
  logo: string;
  favicon: string;
  ogImage?: string;
  /** Descrição para meta tags / Open Graph. */
  descricao?: string;
  cores: { primaria: string; secundaria: string };
  /** Somente dígitos, com DDI e DDD: 5511999998888 */
  whatsapp: string;
  telefone?: string;
  endereco: Endereco;
  mapsUrl: string;
  geo?: { lat: number; lng: number };
  horario: HorarioFuncionamento[];
  /** Usuário sem @ */
  instagram?: string;
  /** Subdomínios que apontam para esta oficina (ex.: "silva" em silva.seudominio.com). */
  subdominios?: string[];
  servicos: ServicoConfig[];
  temGuincho: boolean;
  /** Número do guincho, se diferente do WhatsApp principal. */
  guinchoWhatsapp?: string;
  atendeMotos: boolean;
  mensagens?: MensagensConfig;
}
