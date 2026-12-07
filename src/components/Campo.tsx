import { CircleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

interface Props {
  label: string;
  erro?: string;
  dica?: string;
  children: (props: {
    id: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  }) => ReactNode;
}

/** Label + campo + mensagem de erro/dica ligados por id (acessível). */
export function Campo({ label, erro, dica, children }: Props) {
  const id = useId();
  const idDesc = `${id}-desc`;
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold text-tinta">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': Boolean(erro),
        'aria-describedby': erro || dica ? idDesc : undefined,
      })}
      {erro ? (
        <p
          id={idDesc}
          className="mt-2 flex items-start gap-1.5 text-[14px] font-medium text-red-700"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {erro}
        </p>
      ) : (
        dica && (
          <p id={idDesc} className="mt-2 text-[14px] text-tinta-suave">
            {dica}
          </p>
        )
      )}
    </div>
  );
}

export const classeInput =
  'block w-full min-h-14 rounded-2xl border-0 bg-white px-4 py-3.5 text-[16px] text-tinta shadow-cartao ring-1 ring-borda ' +
  'placeholder:text-slate-500 transition-shadow focus:outline-none focus:ring-2 focus:ring-primaria ' +
  'aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-500';

export function MensagemErro({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-3 flex items-start gap-1.5 text-[14px] font-medium text-red-700">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}
