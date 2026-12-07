import { SERVICOS_PADRAO, servicosPadrao } from '../servicos-padrao';
import type { OficinaConfig } from '../types';

/** Oficina de exemplo 2: verde + amarelo, sem guincho, sem motos. */
const config: OficinaConfig = {
  slug: 'garagem-do-ze',
  nome: 'Garagem do Zé',
  logo: '/oficinas/garagem-do-ze/logo.svg',
  favicon: '/oficinas/garagem-do-ze/favicon.svg',
  ogImage: '/oficinas/garagem-do-ze/og.jpg',
  descricao: 'Mecânica de confiança em Belo Horizonte. Agende sua avaliação pelo WhatsApp.',
  cores: { primaria: '#15803d', secundaria: '#facc15' },
  whatsapp: '5531900000002',
  endereco: {
    logradouro: 'Av. dos Mecânicos, 456',
    bairro: 'Savassi',
    cidade: 'Belo Horizonte',
    uf: 'MG',
    cep: '30100-000',
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Av+dos+Mecanicos+456+Belo+Horizonte',
  horario: [{ dias: ['seg', 'ter', 'qua', 'qui', 'sex'], abre: '07:30', fecha: '17:30' }],
  subdominios: ['ze'],
  servicos: [
    ...servicosPadrao('revisao', 'freios', 'suspensao', 'motor', 'embreagem'),
    {
      // Exemplo de serviço com sintomas customizados.
      ...SERVICOS_PADRAO.eletrica,
      sintomas: [...SERVICOS_PADRAO.eletrica.sintomas, 'Som / multimídia com problema'],
    },
    ...servicosPadrao('alinhamento', 'diagnostico', 'outro'),
  ],
  temGuincho: false,
  atendeMotos: false,
  mensagens: {
    saudacao: 'Oi, {oficina}! Queria agendar uma avaliação 🔧',
    obrigado: 'Valeu! O Zé confirma seu horário assim que sair de baixo do carro. 😉',
  },
};

export default config;
