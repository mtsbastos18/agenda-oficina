import { ChevronLeft } from 'lucide-react';
import type { OficinaConfig } from '../config/types';
import { urlPublica } from '../lib/urlPublica';
import { ProgressBar } from './ProgressBar';

interface Props {
  cfg: OficinaConfig;
  podeVoltar: boolean;
  onVoltar: () => void;
  progresso?: { atual: number; total: number; fracao: number; rotulo: string };
}

export function Header({ cfg, podeVoltar, onVoltar, progresso }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-fundo/95 backdrop-blur-xl">
      <div className="mx-auto max-w-lg px-4 pb-3 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="flex h-14 items-center">
          <button
            type="button"
            onClick={onVoltar}
            disabled={!podeVoltar}
            aria-label="Voltar"
            className="pressionavel flex size-12 items-center justify-center rounded-full bg-white text-tinta shadow-cartao ring-1 ring-borda disabled:opacity-35 disabled:shadow-none"
          >
            <ChevronLeft className="size-6" strokeWidth={2.25} aria-hidden="true" />
          </button>
          <div className="flex min-w-0 flex-1 justify-center px-3">
            <img
              src={urlPublica(cfg.logo)}
              alt={cfg.nome}
              className="h-8 w-auto max-w-full object-contain"
            />
          </div>
          {/* Espaço simétrico ao botão voltar, para o logo ficar centralizado. */}
          <span className="size-12" aria-hidden="true" />
        </div>
        {progresso && (
          <div className="mt-2">
            <ProgressBar {...progresso} />
          </div>
        )}
      </div>
    </header>
  );
}
