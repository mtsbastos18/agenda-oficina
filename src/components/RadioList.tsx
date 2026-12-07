import type { LucideIcon } from 'lucide-react';
import { toque } from '../lib/toque';
import { Indicador } from './Indicador';

interface Opcao<T extends string> {
  valor: T;
  titulo: string;
  descricao?: string;
  icone?: LucideIcon;
}

interface Props<T extends string> {
  rotulo: string;
  opcoes: Opcao<T>[];
  valor?: T;
  onChange: (valor: T) => void;
}

/** Lista agrupada num só cartão, no estilo dos ajustes do celular. Escolha única. */
export function RadioList<T extends string>({ rotulo, opcoes, valor, onChange }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="overflow-hidden rounded-3xl bg-white shadow-cartao ring-1 ring-borda"
    >
      {opcoes.map((o, i) => {
        const ativo = o.valor === valor;
        const Icone = o.icone;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={ativo}
            onClick={() => {
              toque();
              onChange(o.valor);
            }}
            className={`flex min-h-15 w-full items-center gap-3.5 px-4 py-3 text-left transition-colors active:bg-slate-50 aria-pressed:bg-primaria-suave ${
              i > 0 ? 'border-t border-slate-100' : ''
            }`}
          >
            {Icone && <Icone className="size-5 shrink-0 text-tinta-suave" aria-hidden="true" />}
            <span className="min-w-0 flex-1">
              <span className="block text-[16px] font-medium text-tinta">{o.titulo}</span>
              {o.descricao && (
                <span className="block text-[13px] text-tinta-suave">{o.descricao}</span>
              )}
            </span>
            <Indicador tipo="radio" ativo={ativo} />
          </button>
        );
      })}
    </div>
  );
}
