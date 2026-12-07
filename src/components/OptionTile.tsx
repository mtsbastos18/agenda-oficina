import type { LucideIcon } from 'lucide-react';
import { toque } from '../lib/toque';
import { Indicador } from './Indicador';

interface Props {
  selecionado: boolean;
  onClick: () => void;
  titulo: string;
  descricao?: string;
  icone: LucideIcon;
  tipo?: 'radio' | 'checkbox';
  /** Ícone grande centralizado (tipo de veículo). */
  destaque?: boolean;
}

/** Bloco de grade com ícone em cima. Ideal para escolhas visuais (veículo, serviços). */
export function OptionTile({
  selecionado,
  onClick,
  titulo,
  descricao,
  icone: Icone,
  tipo = 'radio',
  destaque,
}: Props) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={() => {
        toque();
        onClick();
      }}
      className={`pressionavel group relative flex w-full flex-col rounded-3xl bg-white p-4 text-left shadow-cartao ring-1 ring-borda aria-pressed:bg-primaria-suave aria-pressed:ring-2 aria-pressed:ring-primaria ${
        destaque
          ? 'min-h-36 items-center justify-start gap-3 pt-5 text-center'
          : 'min-h-[7.5rem] items-start gap-3'
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition-colors group-aria-pressed:bg-primaria group-aria-pressed:text-primaria-texto ${
          destaque ? 'size-16' : 'size-12'
        }`}
      >
        <Icone className={destaque ? 'size-8' : 'size-6'} strokeWidth={1.9} />
      </span>
      <span className="block">
        <span className="block text-[15px] font-semibold leading-snug text-tinta">{titulo}</span>
        {descricao && (
          <span className="mt-0.5 block text-[13px] leading-snug text-tinta-suave">
            {descricao}
          </span>
        )}
      </span>
      {(tipo === 'checkbox' || !destaque) && (
        <span className="absolute right-3 top-3">
          <Indicador tipo={tipo} ativo={selecionado} />
        </span>
      )}
    </button>
  );
}
