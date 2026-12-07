import { AtSign, Check, Clock, Hourglass, MapPin, Navigation, RotateCcw, Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { OficinaConfig } from '../config/types';
import { trackEvent } from '../lib/analytics';
import { descreverHorario } from '../lib/datas';

interface Props {
  cfg: OficinaConfig;
  /** Resumo da disponibilidade informada (ex.: "qui 10/12 ou sex 11/12 · manhã"). */
  disponibilidade: string;
  linkMensagem: string;
  onNovo: () => void;
}

export function ObrigadoScreen({ cfg, disponibilidade, linkMensagem, onNovo }: Props) {
  const titulo = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus();
  }, []);
  const e = cfg.endereco;

  return (
    <section aria-labelledby="titulo-obrigado" className="pt-4">
      <div className="text-center">
        <span className="anim-sucesso relative mx-auto flex size-20 items-center justify-center rounded-full bg-primaria text-primaria-texto shadow-flutuante">
          <Check className="size-10" strokeWidth={3} aria-hidden="true" />
        </span>
        <h1
          id="titulo-obrigado"
          ref={titulo}
          tabIndex={-1}
          className="mt-6 text-[1.75rem] font-extrabold tracking-tight focus:outline-none"
        >
          Solicitação enviada!
        </h1>
        <p className="mx-auto mt-2 max-w-[34ch] text-[16px] text-tinta-suave">
          {cfg.mensagens?.obrigado ??
            `A ${cfg.nome} vai confirmar seu horário pelo WhatsApp em breve.`}
        </p>
        {disponibilidade && (
          <div className="mx-auto mt-5 flex max-w-sm items-center gap-3 rounded-2xl bg-white p-4 text-left shadow-cartao ring-1 ring-borda">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"
              aria-hidden="true"
            >
              <Hourglass className="size-5" />
            </span>
            <span>
              <span className="block text-[13px] font-medium text-tinta-suave">
                Aguardando confirmação da oficina
              </span>
              <span className="block text-[15px] font-semibold">{disponibilidade}</span>
            </span>
          </div>
        )}
        <a
          href={linkMensagem}
          target="_blank"
          rel="noopener noreferrer"
          className="pressionavel mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-tinta shadow-cartao ring-1 ring-borda"
        >
          <Send className="size-4" aria-hidden="true" />O WhatsApp não abriu? Enviar de novo
        </a>
      </div>

      <div className="anim-subir mt-8 overflow-hidden rounded-3xl bg-white shadow-cartao ring-1 ring-borda">
        <div className="px-5 pb-1 pt-5">
          <h2 className="text-[17px] font-bold">Onde estamos</h2>
        </div>
        <dl className="divide-y divide-slate-100">
          <div className="flex gap-3.5 px-5 py-4">
            <dt className="sr-only">Endereço</dt>
            <MapPin className="mt-0.5 size-5 shrink-0 text-tinta-suave" aria-hidden="true" />
            <dd className="text-[15px] leading-snug">
              {e.logradouro} – {e.bairro}
              <span className="block text-tinta-suave">
                {e.cidade}/{e.uf} · CEP {e.cep}
              </span>
            </dd>
          </div>
          <div className="flex gap-3.5 px-5 py-4">
            <dt className="sr-only">Horário</dt>
            <Clock className="mt-0.5 size-5 shrink-0 text-tinta-suave" aria-hidden="true" />
            <dd className="text-[15px] leading-snug">
              {descreverHorario(cfg.horario).map((h) => (
                <span key={h} className="block">
                  {h}
                </span>
              ))}
            </dd>
          </div>
        </dl>
        <div className="grid gap-2.5 p-4 pt-1">
          <a
            href={cfg.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent('como_chegar')}
            className="pressionavel flex min-h-14 items-center justify-center gap-2 rounded-full bg-primaria px-4 text-[16px] font-bold text-primaria-texto"
          >
            <Navigation className="size-5" aria-hidden="true" />
            Como chegar
          </a>
          {cfg.instagram && (
            <a
              href={`https://instagram.com/${cfg.instagram}`}
              target="_blank"
              rel="noopener noreferrer"
              className="pressionavel flex min-h-12 items-center justify-center gap-2 rounded-full bg-slate-100 px-4 text-[15px] font-semibold text-tinta"
            >
              <AtSign className="size-5" aria-hidden="true" />
              {cfg.instagram}
            </a>
          )}
        </div>
      </div>

      <div className="mt-6 text-center">
        <button
          type="button"
          onClick={onNovo}
          className="pressionavel inline-flex min-h-12 items-center gap-2 rounded-full px-4 text-[15px] font-semibold text-tinta-suave"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Fazer outra solicitação
        </button>
      </div>
    </section>
  );
}
