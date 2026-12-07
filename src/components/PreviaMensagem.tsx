import { ChevronDown } from 'lucide-react';

/** Mostra exatamente o texto que vai para o WhatsApp, num balão de conversa. */
export function PreviaMensagem({ mensagem }: { mensagem: string }) {
  return (
    <details className="group rounded-3xl bg-white shadow-cartao ring-1 ring-borda">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-2 px-5 text-[15px] font-semibold text-tinta [&::-webkit-details-marker]:hidden">
        Ver mensagem que será enviada
        <ChevronDown
          className="size-5 text-tinta-suave transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="rounded-b-3xl bg-[#efeae2] px-4 pb-5 pt-4">
        <p className="ml-auto max-w-[92%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-[#d9fdd3] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#111b21] shadow-sm">
          {mensagem}
        </p>
      </div>
    </details>
  );
}
