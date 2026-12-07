import { ChevronDown } from 'lucide-react';
import { Campo, classeInput } from '../components/Campo';
import { listaAnos } from '../data/anos';
import { SUGESTOES_MOTORIZACAO } from '../data/motorizacoes';
import { toque } from '../lib/toque';
import { LIMITE_MOTORIZACAO } from '../wizard/validation';
import type { StepProps } from './types';

const EXEMPLOS = {
  carro: 'Ex.: Onix, HB20, Gol',
  moto: 'Ex.: CG 160, Biz, Fazer 250',
  utilitario: 'Ex.: Strada, Hilux, S10',
};

export function ModeloAno({ r, definir, erros }: StepProps) {
  const anos = listaAnos();
  const tipo = r.veiculo.tipo ?? 'carro';
  const motorizacao = r.veiculo.motorizacao ?? '';
  return (
    <div className="grid gap-6">
      <Campo label="Modelo" erro={erros.modelo}>
        {(p) => (
          <input
            {...p}
            className={classeInput}
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="next"
            placeholder={EXEMPLOS[r.veiculo.tipo ?? 'carro']}
            value={r.veiculo.modelo ?? ''}
            onChange={(e) => definir({ veiculo: { modelo: e.target.value } })}
          />
        )}
      </Campo>
      <Campo
        label="Motorização (opcional)"
        erro={erros.motorizacao}
        dica="Está no documento ou na tampa traseira. Se não souber, pode deixar em branco."
      >
        {(p) => (
          <div>
            <input
              {...p}
              className={classeInput}
              autoComplete="off"
              enterKeyHint="next"
              maxLength={LIMITE_MOTORIZACAO + 10}
              placeholder={tipo === 'moto' ? 'Ex.: 160cc' : 'Ex.: 1.0 Turbo, 1.6, 2.0 Diesel'}
              value={motorizacao}
              onChange={(e) => definir({ veiculo: { motorizacao: e.target.value } })}
            />
            <div
              className="mt-2.5 flex flex-wrap gap-2"
              role="group"
              aria-label="Sugestões de motorização"
            >
              {SUGESTOES_MOTORIZACAO[tipo].map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={motorizacao === m}
                  onClick={() => {
                    toque();
                    definir({ veiculo: { motorizacao: motorizacao === m ? '' : m } });
                  }}
                  className="pressionavel min-h-12 rounded-full bg-white px-4 text-[14px] font-semibold text-tinta shadow-cartao ring-1 ring-borda aria-pressed:bg-primaria aria-pressed:text-primaria-texto aria-pressed:ring-primaria"
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        )}
      </Campo>
      <Campo label="Ano" erro={erros.ano}>
        {(p) => (
          <div className="relative">
            <select
              {...p}
              className={`${classeInput} appearance-none pr-12 ${r.veiculo.ano ? '' : 'text-slate-500'}`}
              value={r.veiculo.ano ?? ''}
              onChange={(e) => definir({ veiculo: { ano: Number(e.target.value) || undefined } })}
            >
              <option value="" disabled>
                Selecione o ano
              </option>
              {anos.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-4 top-1/2 size-5 -translate-y-1/2 text-tinta-suave"
              aria-hidden="true"
            />
          </div>
        )}
      </Campo>
    </div>
  );
}
