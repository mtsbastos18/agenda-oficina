import { MessageCircle } from 'lucide-react';
import type { OficinaConfig } from '../config/types';
import { trackEvent } from '../lib/analytics';
import { linkWhatsapp } from '../lib/whatsapp';

export function FooterContato({ cfg }: { cfg: OficinaConfig }) {
  return (
    <footer className="mt-10 flex justify-center pb-6">
      <a
        href={linkWhatsapp(cfg.whatsapp)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackEvent('contato_direto')}
        className="pressionavel inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-[14px] font-semibold text-tinta-suave hover:bg-white hover:text-tinta"
      >
        <MessageCircle className="size-[18px]" aria-hidden="true" />
        Dúvida? Fale direto com a oficina
      </a>
    </footer>
  );
}
