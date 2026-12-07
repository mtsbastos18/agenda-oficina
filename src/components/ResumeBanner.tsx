import { History } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface Props {
  onContinuar: () => void;
  onRecomecar: () => void;
}

export function ResumeBanner({ onContinuar, onRecomecar }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div
      role="region"
      aria-labelledby="titulo-retomar"
      className="anim-subir mb-6 rounded-3xl bg-white p-5 shadow-flutuante ring-1 ring-borda"
    >
      <div className="flex items-start gap-3">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primaria-suave text-primaria"
          aria-hidden="true"
        >
          <History className="size-5" />
        </span>
        <div>
          <p id="titulo-retomar" className="font-bold text-tinta">
            Continuar de onde parou?
          </p>
          <p className="mt-0.5 text-[14px] text-tinta-suave">
            Você tem uma solicitação em andamento neste aparelho.
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onRecomecar}
          className="pressionavel min-h-12 rounded-full bg-slate-100 px-4 font-semibold text-tinta"
        >
          Recomeçar
        </button>
        <button
          ref={ref}
          type="button"
          onClick={onContinuar}
          className="pressionavel min-h-12 rounded-full bg-primaria px-4 font-bold text-primaria-texto"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
