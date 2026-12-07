import { describe, expect, it } from 'vitest';
import { etapaValida, validarEtapa, type ContextoValidacao } from '../wizard/validation';
import { respostasIniciais } from '../wizard/reducer';
import { oficinaTeste, respostasCompletas } from './fixtures';

// Segunda-feira, 07/12/2026
const ctx: ContextoValidacao = { cfg: oficinaTeste, hoje: new Date(2026, 11, 7) };

describe('validação por etapa', () => {
  it('respostas completas passam em todas as etapas', () => {
    const r = respostasCompletas();
    for (const id of [
      'tipo',
      'marca',
      'modeloAno',
      'km',
      'servicos',
      'sintomas',
      'urgencia',
      'quando',
      'dados',
    ] as const) {
      expect(validarEtapa(id, r, ctx), id).toEqual({});
    }
  });

  it('respostas vazias bloqueiam as etapas obrigatórias', () => {
    const r = respostasIniciais();
    expect(etapaValida('tipo', r, ctx)).toBe(false);
    expect(etapaValida('marca', r, ctx)).toBe(false);
    expect(validarEtapa('modeloAno', r, ctx)).toHaveProperty('modelo');
    expect(validarEtapa('modeloAno', r, ctx)).toHaveProperty('ano');
    expect(etapaValida('km', r, ctx)).toBe(false);
    expect(etapaValida('servicos', r, ctx)).toBe(false);
    expect(etapaValida('urgencia', r, ctx)).toBe(false);
    expect(etapaValida('quando', r, ctx)).toBe(false);
    expect(etapaValida('dados', r, ctx)).toBe(false);
    // Sintomas é opcional
    expect(etapaValida('sintomas', r, ctx)).toBe(true);
  });

  it('bloqueia moto quando a oficina não atende motos', () => {
    const r = respostasCompletas();
    r.veiculo.tipo = 'moto';
    expect(etapaValida('tipo', r, ctx)).toBe(true);
    expect(etapaValida('tipo', r, { ...ctx, cfg: { ...oficinaTeste, atendeMotos: false } })).toBe(
      false,
    );
  });

  it('marca "Outra" exige o nome', () => {
    const r = respostasCompletas();
    r.veiculo.marca = 'Outra';
    expect(validarEtapa('marca', r, ctx)).toHaveProperty('marcaOutra');
    r.veiculo.marcaOutra = 'Lifan';
    expect(etapaValida('marca', r, ctx)).toBe(true);
  });

  it('ano fora da faixa é inválido', () => {
    const r = respostasCompletas();
    r.veiculo.ano = 2028;
    expect(validarEtapa('modeloAno', r, ctx)).toHaveProperty('ano');
    r.veiculo.ano = 2027;
    expect(etapaValida('modeloAno', r, ctx)).toBe(true);
  });

  it('serviço que a oficina não oferece é inválido', () => {
    expect(etapaValida('servicos', respostasCompletas({ servicos: ['ar'] }), ctx)).toBe(false);
  });

  it('"Outro serviço" sozinho exige descrição; limite de caracteres', () => {
    expect(
      etapaValida('sintomas', respostasCompletas({ servicos: ['outro'], descricao: '' }), ctx),
    ).toBe(false);
    expect(
      etapaValida(
        'sintomas',
        respostasCompletas({ servicos: ['outro'], descricao: 'Trocar retrovisor' }),
        ctx,
      ),
    ).toBe(true);
    expect(etapaValida('sintomas', respostasCompletas({ descricao: 'x'.repeat(501) }), ctx)).toBe(
      false,
    );
  });

  describe('disponibilidade', () => {
    const com = (
      dias: string[],
      turno: 'manha' | 'tarde' | 'tanto_faz' | undefined = 'tarde',
      qualquerDia = false,
    ) => respostasCompletas({ quando: { dias, turno, qualquerDia } });

    it('exige pelo menos um dia ou "qualquer dia"', () => {
      expect(validarEtapa('quando', com([]), ctx)).toHaveProperty('quando');
      expect(etapaValida('quando', com([], 'tarde', true), ctx)).toBe(true);
    });
    it('exige turno', () => {
      expect(
        validarEtapa('quando', respostasCompletas({ quando: { dias: ['2026-12-08'] } }), ctx),
      ).toHaveProperty('turno');
    });
    it('aceita no máximo 3 dias', () => {
      expect(etapaValida('quando', com(['2026-12-08', '2026-12-09', '2026-12-10']), ctx)).toBe(
        true,
      );
      expect(
        validarEtapa('quando', com(['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']), ctx),
      ).toHaveProperty('quando');
    });
    it('não aceita dia passado ou longe demais, mas aceita hoje', () => {
      expect(validarEtapa('quando', com(['2026-12-04']), ctx)).toHaveProperty('quando');
      expect(validarEtapa('quando', com(['2027-02-01']), ctx)).toHaveProperty('quando');
      expect(etapaValida('quando', com(['2026-12-07']), ctx)).toBe(true);
    });
    it('não aceita dia em que a oficina está fechada', () => {
      expect(validarEtapa('quando', com(['2026-12-13']), ctx).quando).toMatch(/não abre/); // domingo
    });
    it('avisa quando o turno não existe no dia escolhido (sábado só de manhã)', () => {
      expect(validarEtapa('quando', com(['2026-12-12'], 'tarde'), ctx).turno).toMatch(
        /só atende de manhã/,
      );
      expect(etapaValida('quando', com(['2026-12-12'], 'manha'), ctx)).toBe(true);
      expect(etapaValida('quando', com(['2026-12-12'], 'tanto_faz'), ctx)).toBe(true);
    });
  });

  describe('dados', () => {
    it('exige celular quando a preferência é WhatsApp', () => {
      const r = respostasCompletas({
        contato: { nome: 'Ana', whatsapp: '(11) 3456-7890', preferencia: 'whatsapp' },
      });
      expect(validarEtapa('dados', r, ctx)).toHaveProperty('whatsapp');
    });
    it('aceita fixo quando a preferência é ligação', () => {
      const r = respostasCompletas({
        contato: { nome: 'Ana', whatsapp: '(11) 3456-7890', preferencia: 'ligacao' },
      });
      expect(etapaValida('dados', r, ctx)).toBe(true);
    });
    it('exige nome', () => {
      const r = respostasCompletas({
        contato: { nome: ' a ', whatsapp: '11987654321', preferencia: 'whatsapp' },
      });
      expect(validarEtapa('dados', r, ctx)).toHaveProperty('nome');
    });
  });
});

describe('serviços por tipo de veículo', () => {
  it('ar-condicionado não vale para moto', () => {
    const cfg = {
      ...oficinaTeste,
      servicos: [
        ...oficinaTeste.servicos,
        {
          id: 'ar',
          nome: 'Ar',
          icone: 'ar' as const,
          sintomas: [],
          tiposVeiculo: ['carro' as const],
        },
      ],
    };
    const r = respostasCompletas({ servicos: ['ar'] });
    expect(etapaValida('servicos', r, { ...ctx, cfg })).toBe(true);
    r.veiculo.tipo = 'moto';
    expect(etapaValida('servicos', r, { ...ctx, cfg })).toBe(false);
  });
});

describe('motorização', () => {
  it('é opcional, com limite de tamanho', () => {
    const r = respostasCompletas();
    expect(etapaValida('modeloAno', r, ctx)).toBe(true);
    r.veiculo.motorizacao = 'x'.repeat(41);
    expect(validarEtapa('modeloAno', r, ctx)).toHaveProperty('motorizacao');
  });
});
