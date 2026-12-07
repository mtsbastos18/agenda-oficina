import type { OficinaConfig } from '../config/types';
import { servicosPadrao } from '../config/servicos-padrao';
import type { Respostas } from '../wizard/types';
import { respostasIniciais } from '../wizard/reducer';

export const oficinaTeste: OficinaConfig = {
  slug: 'teste',
  nome: 'Oficina Teste',
  logo: '/logo.svg',
  favicon: '/favicon.svg',
  cores: { primaria: '#1d4ed8', secundaria: '#f97316' },
  whatsapp: '5511900000001',
  endereco: {
    logradouro: 'Rua A, 1',
    bairro: 'Centro',
    cidade: 'São Paulo',
    uf: 'SP',
    cep: '01000-000',
  },
  mapsUrl: 'https://maps.google.com/?q=teste',
  horario: [
    { dias: ['seg', 'ter', 'qua', 'qui', 'sex'], abre: '08:00', fecha: '18:00' },
    { dias: ['sab'], abre: '08:00', fecha: '12:00' },
  ],
  servicos: servicosPadrao('revisao', 'freios', 'suspensao', 'diagnostico', 'outro'),
  temGuincho: true,
  atendeMotos: true,
};

export function respostasCompletas(over: Partial<Respostas> = {}): Respostas {
  return {
    ...respostasIniciais(),
    veiculo: { tipo: 'carro', marca: 'Fiat', modelo: 'Uno', ano: 2015, km: '80a150' },
    servicos: ['freios'],
    sintomas: { freios: ['Barulho ao frear', 'Pedal baixo ou mole'] },
    descricao: 'Chia quando freio em descida',
    urgencia: 'com_problema',
    quando: { dias: ['2026-12-10', '2026-12-11'], turno: 'manha' },
    contato: { nome: 'João Silva', whatsapp: '11987654321', preferencia: 'whatsapp' },
    ...over,
  };
}
