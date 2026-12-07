import { MessageCircle, ShieldCheck, Timer } from 'lucide-react';
import type { OficinaConfig } from '../config/types';

/** Cartão de abertura na primeira etapa: quem é a oficina e o que esperar. */
export function BoasVindas({ cfg }: { cfg: OficinaConfig }) {
  const itens = [
    { icone: Timer, texto: '1 minuto' },
    { icone: MessageCircle, texto: 'Confirma no WhatsApp' },
    { icone: ShieldCheck, texto: 'Sem compromisso' },
  ];
  return (
    <div className="relative mb-8 overflow-hidden rounded-[28px] bg-primaria p-6 text-primaria-texto shadow-flutuante">
      {/* Formas decorativas */}
      <span
        aria-hidden="true"
        className="absolute -right-10 -top-12 size-44 rounded-full bg-white/10"
      />
      <span
        aria-hidden="true"
        className="absolute -bottom-16 right-10 size-32 rounded-full bg-white/[0.07]"
      />
      <span
        aria-hidden="true"
        className="absolute right-6 top-6 size-3 rounded-full bg-secundaria"
      />
      <p className="relative text-[15px] font-semibold">{cfg.nome}</p>
      <p className="relative mt-1 text-[1.65rem] font-extrabold leading-tight tracking-tight">
        Agende sua avaliação
      </p>
      <p className="relative mt-2 max-w-[30ch] text-[15px] leading-snug">
        {cfg.mensagens?.boasVindas ?? 'Conte o problema e escolha quando trazer o veículo.'}
      </p>
      <ul className="relative mt-5 flex flex-wrap gap-2">
        {itens.map(({ icone: Icone, texto }) => (
          <li
            key={texto}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[13px] font-semibold"
          >
            <Icone className="size-4" aria-hidden="true" />
            {texto}
          </li>
        ))}
      </ul>
    </div>
  );
}
