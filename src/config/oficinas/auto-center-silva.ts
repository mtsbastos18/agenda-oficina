import { servicosPadrao } from '../servicos-padrao';
import type { OficinaConfig } from '../types';

/** Oficina de exemplo 1: azul + laranja, com guincho, atende motos. */
const config: OficinaConfig = {
  slug: 'auto-center-silva',
  nome: 'Auto Center Silva',
  logo: '/oficinas/auto-center-silva/logo.svg',
  favicon: '/oficinas/auto-center-silva/favicon.svg',
  ogImage: '/oficinas/auto-center-silva/og.jpg',
  descricao:
    'Agende uma avaliação em 1 minuto. Mecânica geral, freios, suspensão, injeção e ar-condicionado.',
  cores: { primaria: '#1d4ed8', secundaria: '#f97316' },
  whatsapp: '5511900000001',
  telefone: '(11) 3000-0001',
  endereco: {
    logradouro: 'Rua das Oficinas, 123',
    bairro: 'Centro',
    cidade: 'São Paulo',
    uf: 'SP',
    cep: '01000-000',
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Rua+das+Oficinas+123+Sao+Paulo',
  geo: { lat: -23.55, lng: -46.633 },
  horario: [
    { dias: ['seg', 'ter', 'qua', 'qui', 'sex'], abre: '08:00', fecha: '18:00' },
    { dias: ['sab'], abre: '08:00', fecha: '12:00' },
  ],
  instagram: 'autocentersilva',
  subdominios: ['silva'],
  servicos: servicosPadrao(
    'revisao',
    'freios',
    'suspensao',
    'motor',
    'embreagem',
    'cambio',
    'injecao',
    'eletrica',
    'ar',
    'alinhamento',
    'diagnostico',
    'outro',
  ),
  temGuincho: true,
  guinchoWhatsapp: '5511900000009',
  atendeMotos: true,
  mensagens: {
    saudacao: 'Olá, {oficina}! Gostaria de agendar uma avaliação 🔧',
    boasVindas: 'Conte o problema e escolha quando trazer o veículo.',
    obrigado: 'Recebemos sua solicitação! Em breve confirmamos o horário pelo WhatsApp.',
  },
};

export default config;
