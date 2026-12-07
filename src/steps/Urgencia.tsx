import { CarFront, Siren, TriangleAlert, Wrench } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { MensagemErro } from '../components/Campo';
import { OptionCard, type TomIcone } from '../components/OptionCard';
import { URGENCIAS } from '../data/opcoes';
import { trackEvent } from '../lib/analytics';
import { descreverVeiculo } from '../lib/mensagem';
import { linkWhatsapp } from '../lib/whatsapp';
import type { Urgencia as TipoUrgencia } from '../wizard/types';
import type { StepProps } from './types';

const VISUAL: Record<TipoUrgencia, { icone: typeof CarFront; tom: TomIcone }> = {
  normal: { icone: CarFront, tom: 'verde' },
  com_problema: { icone: Wrench, tom: 'ambar' },
  parado: { icone: Siren, tom: 'vermelho' },
};

export function Urgencia({ r, cfg, definir, erros }: StepProps) {
  const parado = r.urgencia === 'parado';
  const aviso = useRef<HTMLDivElement>(null);
  // Leva o aviso (e o botão de guincho) para a área visível, acima da barra fixa.
  useEffect(() => {
    if (!parado) return;
    const id = requestAnimationFrame(() => aviso.current?.scrollIntoView({ block: 'nearest' }));
    return () => cancelAnimationFrame(id);
  }, [parado]);

  const veiculo = descreverVeiculo(r) || 'meu veículo';
  const linkGuincho = linkWhatsapp(
    cfg.guinchoWhatsapp ?? cfg.whatsapp,
    `Olá, ${cfg.nome}! Preciso de guincho para ${veiculo}. Estou em: `,
  );

  return (
    <>
      <div className="grid gap-3">
        {(Object.keys(URGENCIAS) as TipoUrgencia[]).map((u) => (
          <OptionCard
            key={u}
            icone={VISUAL[u].icone}
            tom={VISUAL[u].tom}
            titulo={URGENCIAS[u].titulo}
            descricao={URGENCIAS[u].descricao}
            selecionado={r.urgencia === u}
            // "Parado" não avança sozinho: a pessoa precisa ver o aviso e o botão de guincho.
            onClick={() => definir({ urgencia: u }, { avancar: u !== 'parado' })}
          />
        ))}
      </div>
      <MensagemErro>{erros.urgencia}</MensagemErro>

      {parado && (
        <div
          ref={aviso}
          role="alert"
          className="anim-subir mt-4 scroll-mb-40 rounded-3xl bg-red-50 p-5 text-red-950 ring-1 ring-red-200"
        >
          <p className="flex items-start gap-2.5 text-[15px] font-semibold leading-snug">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-red-700" aria-hidden="true" />
            {cfg.mensagens?.avisoParado ??
              'Não force o veículo. Se houver fumaça, cheiro de queimado ou vazamento, desligue o motor.'}
          </p>
          {cfg.temGuincho ? (
            <a
              href={linkGuincho}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent('guincho_click')}
              className="pressionavel mt-4 flex min-h-12 items-center justify-center gap-2 rounded-full bg-red-600 px-5 font-bold text-white"
            >
              <Siren className="size-5" aria-hidden="true" />
              Pedir guincho agora
            </a>
          ) : (
            <p className="mt-2 text-[14px] leading-snug text-red-900">
              Esta oficina não tem guincho próprio. Continue a solicitação e combinamos como trazer
              o veículo.
            </p>
          )}
        </div>
      )}
    </>
  );
}
