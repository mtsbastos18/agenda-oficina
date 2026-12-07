import { forwardRef, type ReactNode } from 'react';

interface Props {
  titulo: string;
  subtitulo?: ReactNode;
  /** Conteúdo antes do título (ex.: boas-vindas na primeira etapa). */
  topo?: ReactNode;
  children: ReactNode;
}

/** Moldura de uma etapa: título focável (para leitores de tela) + conteúdo. */
export const StepShell = forwardRef<HTMLHeadingElement, Props>(function StepShell(
  { titulo, subtitulo, topo, children },
  ref,
) {
  return (
    <section aria-labelledby="titulo-etapa" className="flex flex-1 flex-col">
      {topo}
      <h1
        id="titulo-etapa"
        ref={ref}
        tabIndex={-1}
        className="text-[1.75rem] font-extrabold leading-[1.15] tracking-tight text-balance text-tinta focus:outline-none"
      >
        {titulo}
      </h1>
      {subtitulo && <p className="mt-2 text-[16px] text-tinta-suave">{subtitulo}</p>}
      <div className="mt-6 flex-1">{children}</div>
    </section>
  );
});

/** Barra fixa no rodapé com a ação principal da etapa. */
export function BarraAcao({ children, apoio }: { children: ReactNode; apoio?: ReactNode }) {
  return (
    <div className="anim-subir fixed inset-x-0 bottom-0 z-20 border-t border-borda/70 bg-white/85 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto max-w-lg px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
        {children}
        {apoio && <p className="mt-2 text-center text-[13px] text-tinta-suave">{apoio}</p>}
      </div>
    </div>
  );
}

export function BotaoPrimario({
  children,
  onClick,
  icone,
}: {
  children: ReactNode;
  onClick: () => void;
  icone?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="pressionavel flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-primaria px-6 text-[17px] font-bold text-primaria-texto shadow-flutuante"
    >
      {children}
      {icone}
    </button>
  );
}
