import type { LucideIcon } from 'lucide-react';
import { toque } from '../lib/toque';

interface Props<T extends string> {
  rotulo: string;
  opcoes: { valor: T; titulo: string; icone?: LucideIcon }[];
  valor?: T;
  onChange: (valor: T) => void;
}

/** Controle segmentado (pílulas lado a lado) para poucas opções curtas. */
export function Segmented<T extends string>({ rotulo, opcoes, valor, onChange }: Props<T>) {
  return (
    <div
      role="group"
      aria-label={rotulo}
      className="grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-slate-200/70 p-1"
    >
      {opcoes.map(({ valor: v, titulo, icone: Icone }) => (
        <button
          key={v}
          type="button"
          aria-pressed={v === valor}
          onClick={() => {
            toque();
            onChange(v);
          }}
          className="pressionavel flex min-h-12 items-center justify-center gap-2 rounded-xl px-2 text-[15px] font-semibold text-slate-600 aria-pressed:bg-white aria-pressed:text-tinta aria-pressed:shadow-cartao"
        >
          {Icone && <Icone className="size-[18px]" aria-hidden="true" />}
          {titulo}
        </button>
      ))}
    </div>
  );
}
