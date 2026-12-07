import { CalendarCheck, Check, Shuffle } from 'lucide-react';
import { useMemo } from 'react';
import { MensagemErro } from '../components/Campo';
import { Segmented } from '../components/Segmented';
import { TURNOS } from '../data/opcoes';
import { descreverHorario, proximosDiasAbertos, rotuloDia } from '../lib/datas';
import { toque } from '../lib/toque';
import { JANELA_AGENDAMENTO, MAX_DIAS } from '../wizard/validation';
import type { Turno } from '../wizard/types';
import type { StepProps } from './types';

const QUANTIDADE_DIAS = 12;

export function Quando({ r, cfg, dispatch, definir, erros }: StepProps) {
  const agora = useMemo(() => new Date(), []);
  const dias = useMemo(
    () => proximosDiasAbertos(cfg.horario, agora, QUANTIDADE_DIAS, JANELA_AGENDAMENTO),
    [cfg.horario, agora],
  );
  const { dias: escolhidos, qualquerDia, turno } = r.quando;
  const cheio = escolhidos.length >= MAX_DIAS;

  return (
    <div className="grid gap-7">
      <div className="flex items-start gap-3 rounded-2xl bg-primaria-suave p-4 text-[14px] leading-snug text-tinta">
        <CalendarCheck className="mt-0.5 size-5 shrink-0 text-primaria" aria-hidden="true" />
        <p>
          Escolha <strong>até {MAX_DIAS} dias</strong> em que você pode levar o veículo. A oficina
          confirma o horário pelo WhatsApp.
        </p>
      </div>

      <fieldset>
        <legend className="mb-2.5 flex w-full items-baseline justify-between text-[15px] font-semibold text-tinta">
          Dias disponíveis
          <span
            className="text-[13px] font-medium tabular-nums text-tinta-suave"
            aria-live="polite"
          >
            {escolhidos.length > 0 ? `${escolhidos.length} de ${MAX_DIAS}` : ''}
          </span>
        </legend>
        <div className="grid grid-cols-4 gap-2">
          {dias.map((iso) => {
            const ativo = escolhidos.includes(iso);
            const bloqueado = !ativo && cheio;
            const { semana, dia, mes } = rotuloDia(iso, agora);
            return (
              <button
                key={iso}
                type="button"
                aria-pressed={ativo}
                aria-disabled={bloqueado}
                aria-label={`${semana}, ${dia} de ${mes}`}
                onClick={() => {
                  if (bloqueado) return;
                  toque();
                  dispatch({ type: 'TOGGLE_DIA', data: iso, max: MAX_DIAS });
                }}
                className="pressionavel relative flex min-h-[4.75rem] flex-col items-center justify-center rounded-2xl bg-white shadow-cartao ring-1 ring-borda aria-disabled:opacity-40 aria-disabled:shadow-none aria-pressed:bg-primaria aria-pressed:text-primaria-texto aria-pressed:ring-primaria"
              >
                <span className="text-[12px] font-semibold">{semana}</span>
                <span className="text-[22px] font-extrabold leading-tight tabular-nums">{dia}</span>
                <span className="text-[12px] font-medium opacity-80">{mes}</span>
                {ativo && (
                  <span className="anim-pop absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-white text-primaria shadow-cartao">
                    <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={Boolean(qualquerDia)}
          onClick={() => {
            toque();
            definir({ quando: { qualquerDia: !qualquerDia } });
          }}
          className="pressionavel mt-2.5 flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 px-4 text-[15px] font-semibold text-tinta aria-pressed:border-solid aria-pressed:border-primaria aria-pressed:bg-primaria-suave"
        >
          <Shuffle className="size-[18px]" aria-hidden="true" />
          Qualquer dia serve
        </button>
        <MensagemErro>{erros.quando}</MensagemErro>
        <p className="mt-2.5 text-[13px] text-tinta-suave">
          Funcionamento: {descreverHorario(cfg.horario).join(' · ')}
        </p>
      </fieldset>

      <div>
        <p className="mb-2.5 text-[15px] font-semibold text-tinta">Melhor turno</p>
        <Segmented
          rotulo="Melhor turno"
          valor={turno}
          opcoes={(Object.keys(TURNOS) as Turno[]).map((t) => ({ valor: t, titulo: TURNOS[t] }))}
          onChange={(t) => definir({ quando: { turno: t } })}
        />
        <MensagemErro>{erros.turno}</MensagemErro>
      </div>
    </div>
  );
}
