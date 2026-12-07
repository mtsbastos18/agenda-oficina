import { describe, expect, it } from 'vitest';
import { montarMensagem } from '../lib/mensagem';
import { linkWhatsapp } from '../lib/whatsapp';
import { oficinaTeste, respostasCompletas } from './fixtures';

describe('montarMensagem', () => {
  it('gera a mensagem completa no formato combinado', () => {
    expect(montarMensagem(respostasCompletas(), oficinaTeste)).toBe(
      [
        'Olá, Oficina Teste! Gostaria de agendar uma avaliação 🔧',
        '',
        '🚗 Veículo: Fiat Uno 2015 · 80 a 150 mil km',
        '🛠️ Serviços: Freios',
        '⚠️ Sintomas: Barulho ao frear, Pedal baixo ou mole — "Chia quando freio em descida"',
        '⏱️ Situação: Rodando com problema',
        '📅 Disponibilidade: qui 10/12 ou sex 11/12 · manhã',
        '👤 João Silva · (11) 98765-4321',
        '',
        'Pode me confirmar um horário? Obrigado!',
      ].join('\n'),
    );
  });

  it('usa a saudação customizada da oficina', () => {
    const cfg = { ...oficinaTeste, mensagens: { saudacao: 'Oi {oficina}!' } };
    expect(montarMensagem(respostasCompletas(), cfg).split('\n')[0]).toBe('Oi Oficina Teste!');
  });

  it('omite linhas vazias e "não sei" do km', () => {
    const r = respostasCompletas({
      veiculo: {
        tipo: 'moto',
        marca: 'Outra',
        marcaOutra: '  Benelli ',
        modelo: 'TNT',
        ano: 2020,
        km: 'naosei',
      },
      servicos: ['diagnostico'],
      sintomas: {},
      descricao: '   ',
      quando: { dias: [], qualquerDia: true, turno: 'tanto_faz' },
    });
    const msg = montarMensagem(r, oficinaTeste);
    expect(msg).toContain('🏍️ Veículo: Benelli TNT 2020\n');
    expect(msg).not.toContain('Sintomas');
    expect(msg).toContain('📅 Disponibilidade: Qualquer dia\n');
    expect(msg).toContain('🛠️ Serviços: Diagnóstico');
  });

  it('mostra só a descrição quando não há sintomas marcados', () => {
    const r = respostasCompletas({ sintomas: {}, descricao: 'Faz um\nbarulho  estranho' });
    expect(montarMensagem(r, oficinaTeste)).toContain('⚠️ Sintomas: "Faz um barulho estranho"');
  });

  it('lista sintomas na ordem dos serviços e sem repetição', () => {
    const r = respostasCompletas({
      servicos: ['suspensao', 'freios'],
      sintomas: {
        freios: ['Barulho ao frear'],
        suspensao: ['Barulho ao frear', 'Carro balançando muito'],
      },
      descricao: '',
    });
    expect(montarMensagem(r, oficinaTeste)).toContain(
      '⚠️ Sintomas: Barulho ao frear, Carro balançando muito\n',
    );
  });

  it('ignora sintomas de serviços que foram desmarcados', () => {
    const r = respostasCompletas({
      servicos: ['revisao'],
      sintomas: { freios: ['Barulho ao frear'] },
      descricao: '',
    });
    expect(montarMensagem(r, oficinaTeste)).not.toContain('Barulho ao frear');
  });

  it('marca urgência "parado" e preferência por ligação', () => {
    const r = respostasCompletas({
      urgencia: 'parado',
      contato: { nome: 'Ana', whatsapp: '31912345678', preferencia: 'ligacao' },
    });
    const msg = montarMensagem(r, oficinaTeste);
    expect(msg).toContain('⏱️ Situação: Parado 🚨');
    expect(msg).toContain('👤 Ana · (31) 91234-5678 · prefere ligação');
  });

  it('sobrevive ao encodeURIComponent no link do WhatsApp', () => {
    const msg = montarMensagem(
      respostasCompletas({ descricao: 'Barulho & chiado #1 ?' }),
      oficinaTeste,
    );
    const link = linkWhatsapp(oficinaTeste.whatsapp, msg);
    expect(link.startsWith('https://wa.me/5511900000001?text=')).toBe(true);
    expect(decodeURIComponent(link.split('?text=')[1] ?? '')).toBe(msg);
    expect(link).not.toMatch(/[\s&#]/);
  });
});

describe('disponibilidade na mensagem', () => {
  it('lista três dias com vírgula e "ou"', () => {
    const r = respostasCompletas({
      quando: { dias: ['2026-12-10', '2026-12-08', '2026-12-11'], turno: 'tarde' },
    });
    expect(montarMensagem(r, oficinaTeste)).toContain(
      '📅 Disponibilidade: ter 08/12, qui 10/12 ou sex 11/12 · tarde\n',
    );
  });

  it('ordena os dias e omite "tanto faz"', () => {
    const r = respostasCompletas({
      quando: { dias: ['2026-12-11', '2026-12-08'], turno: 'tanto_faz' },
    });
    expect(montarMensagem(r, oficinaTeste)).toContain(
      '📅 Disponibilidade: ter 08/12 ou sex 11/12\n',
    );
  });
});

describe('linkWhatsapp', () => {
  it('sem texto abre conversa em branco', () => {
    expect(linkWhatsapp('+55 (11) 90000-0001')).toBe('https://wa.me/5511900000001');
  });
});

describe('motorização', () => {
  it('entra entre o modelo e o ano', () => {
    const r = respostasCompletas();
    r.veiculo.motorizacao = '  1.0   Turbo ';
    expect(montarMensagem(r, oficinaTeste)).toContain(
      '🚗 Veículo: Fiat Uno 1.0 Turbo 2015 · 80 a 150 mil km',
    );
  });
});
