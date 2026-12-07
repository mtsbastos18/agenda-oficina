interface Props {
  atual: number;
  total: number;
  /** 0–1, progresso total (avança também dentro de cada grupo). */
  fracao: number;
  rotulo: string;
}

/** Barra segmentada: um segmento por etapa; o segmento atual enche aos poucos. */
export function ProgressBar({ atual, total, fracao, rotulo }: Props) {
  const pct = Math.round(Math.min(1, Math.max(0, fracao)) * 100);
  const dentroDoGrupo = Math.min(1, Math.max(0, fracao * total - (atual - 1)));
  return (
    <div>
      <div
        className="flex gap-1.5"
        role="progressbar"
        aria-label={`Etapa ${atual} de ${total}: ${rotulo}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        {Array.from({ length: total }, (_, i) => {
          const largura = i < atual - 1 ? 1 : i === atual - 1 ? Math.max(dentroDoGrupo, 0.12) : 0;
          return (
            <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
              <span
                className="barra-progresso block h-full rounded-full bg-primaria"
                style={{ width: `${largura * 100}%` }}
              />
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex items-baseline justify-between text-[13px]" aria-hidden="true">
        <span className="font-semibold text-tinta">{rotulo}</span>
        <span className="font-medium tabular-nums text-tinta-suave">
          {atual} de {total}
        </span>
      </div>
    </div>
  );
}
