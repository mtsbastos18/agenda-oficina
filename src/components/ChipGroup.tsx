import { Check } from 'lucide-react';
import { toque } from '../lib/toque';

interface Props {
  legenda: string;
  opcoes: string[];
  selecionados: string[];
  onToggle: (opcao: string) => void;
}

/** Chips de múltipla escolha agrupados num fieldset (legenda lida pelo leitor de tela). */
export function ChipGroup({ legenda, opcoes, selecionados, onToggle }: Props) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-[15px] font-semibold text-tinta">{legenda}</legend>
      <div className="flex flex-wrap gap-2">
        {opcoes.map((op) => {
          const ativo = selecionados.includes(op);
          return (
            <button
              key={op}
              type="button"
              aria-pressed={ativo}
              onClick={() => {
                toque();
                onToggle(op);
              }}
              className="pressionavel inline-flex min-h-12 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-left text-[15px] font-medium text-tinta shadow-cartao ring-1 ring-borda aria-pressed:bg-primaria aria-pressed:text-primaria-texto aria-pressed:ring-primaria"
            >
              {ativo && (
                <Check className="anim-pop size-4 shrink-0" strokeWidth={3} aria-hidden="true" />
              )}
              {op}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
