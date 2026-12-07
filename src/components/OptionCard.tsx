import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { toque } from '../lib/toque';
import { Indicador } from './Indicador';

export type TomIcone = 'neutro' | 'verde' | 'ambar' | 'vermelho';

const TONS: Record<TomIcone, string> = {
  neutro:
    'bg-slate-100 text-slate-700 group-aria-pressed:bg-primaria group-aria-pressed:text-primaria-texto',
  verde: 'bg-emerald-50 text-emerald-700',
  ambar: 'bg-amber-50 text-amber-700',
  vermelho: 'bg-red-50 text-red-700',
};

interface Props {
  selecionado: boolean;
  onClick: () => void;
  titulo: ReactNode;
  descricao?: ReactNode;
  icone?: LucideIcon;
  tom?: TomIcone;
  /** Marcador à direita. */
  tipo?: 'radio' | 'checkbox' | 'nenhum';
  className?: string;
}

/** Linha clicável grande (ícone + texto + marcador). aria-pressed comunica o estado. */
export function OptionCard({
  selecionado,
  onClick,
  titulo,
  descricao,
  icone: Icone,
  tom = 'neutro',
  tipo = 'radio',
  className = '',
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={() => {
        toque();
        onClick();
      }}
      className={`pressionavel group flex min-h-16 w-full items-center gap-3.5 rounded-3xl bg-white px-4 py-3.5 text-left shadow-cartao ring-1 ring-borda aria-pressed:bg-primaria-suave aria-pressed:ring-2 aria-pressed:ring-primaria ${className}`}
    >
      {Icone && (
        <span
          aria-hidden="true"
          className={`flex size-12 shrink-0 items-center justify-center rounded-2xl transition-colors ${TONS[tom]}`}
        >
          <Icone className="size-6" strokeWidth={2} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold leading-snug text-tinta">{titulo}</span>
        {descricao && (
          <span className="mt-0.5 block text-[14px] leading-snug text-tinta-suave">
            {descricao}
          </span>
        )}
      </span>
      {tipo !== 'nenhum' && <Indicador tipo={tipo} ativo={selecionado} />}
    </button>
  );
}
