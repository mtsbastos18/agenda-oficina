import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { Campo, MensagemErro, classeInput } from '../components/Campo';
import { MARCAS, MARCA_OUTRA, filtrarMarcas } from '../data/marcas';
import { toque } from '../lib/toque';
import type { StepProps } from './types';

const classeMarca =
  'pressionavel flex min-h-14 items-center justify-center rounded-2xl bg-white px-3 text-center text-[15px] font-semibold text-tinta shadow-cartao ring-1 ring-borda aria-pressed:bg-primaria aria-pressed:text-primaria-texto aria-pressed:ring-primaria';

export function Marca({ r, definir, erros }: StepProps) {
  const [busca, setBusca] = useState('');
  const marcas = MARCAS[r.veiculo.tipo ?? 'carro'];
  const filtradas = filtrarMarcas(marcas, busca);
  const outra = r.veiculo.marca === MARCA_OUTRA;

  return (
    <>
      <div className="relative">
        <label htmlFor="busca-marca" className="sr-only">
          Buscar marca
        </label>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-tinta-suave"
          aria-hidden="true"
        />
        <input
          id="busca-marca"
          type="search"
          autoComplete="off"
          placeholder="Buscar marca"
          className={`${classeInput} pl-12 pr-12`}
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          aria-controls="lista-marcas"
        />
        {busca && (
          <button
            type="button"
            onClick={() => setBusca('')}
            aria-label="Limpar busca"
            className="absolute right-1 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full text-tinta-suave"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div id="lista-marcas" className="mt-4 grid grid-cols-2 gap-2.5 min-[420px]:grid-cols-3">
        {filtradas.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={r.veiculo.marca === m}
            className={classeMarca}
            onClick={() => {
              toque();
              definir({ veiculo: { marca: m, marcaOutra: '' } }, { avancar: true });
            }}
          >
            {m}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={outra}
          className={`${classeMarca} col-span-full border-2 border-dashed border-slate-300 bg-transparent shadow-none ring-0`}
          onClick={() => {
            toque();
            definir({
              veiculo: { marca: MARCA_OUTRA, marcaOutra: r.veiculo.marcaOutra || busca.trim() },
            });
          }}
        >
          {filtradas.length ? 'Outra marca' : `Usar “${busca.trim()}”`}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">
        {busca ? `${filtradas.length} marcas encontradas` : ''}
      </p>
      <MensagemErro>{erros.marca}</MensagemErro>

      {outra && (
        <div className="anim-subir mt-5">
          <Campo label="Qual a marca?" erro={erros.marcaOutra}>
            {(p) => (
              <input
                {...p}
                autoFocus
                className={classeInput}
                autoComplete="off"
                autoCapitalize="words"
                value={r.veiculo.marcaOutra ?? ''}
                onChange={(e) => definir({ veiculo: { marcaOutra: e.target.value } })}
              />
            )}
          </Campo>
        </div>
      )}
    </>
  );
}
