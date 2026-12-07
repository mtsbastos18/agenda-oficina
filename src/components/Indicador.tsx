import { Check } from 'lucide-react';

/** Marcador de seleção: círculo (escolha única) ou quadrado (múltipla). */
export function Indicador({ tipo, ativo }: { tipo: 'radio' | 'checkbox'; ativo: boolean }) {
  const forma = tipo === 'radio' ? 'rounded-full' : 'rounded-lg';
  return (
    <span
      aria-hidden="true"
      className={`flex size-6 shrink-0 items-center justify-center ${forma} ${
        ativo ? 'bg-primaria text-primaria-texto' : 'bg-white ring-2 ring-slate-300 ring-inset'
      }`}
    >
      {ativo && <Check className="anim-pop size-4" strokeWidth={3.25} />}
    </span>
  );
}
