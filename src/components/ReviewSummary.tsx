import {
  CalendarDays,
  CarFront,
  ListChecks,
  MessageSquareText,
  Siren,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { OficinaConfig } from '../config/types';
import { FAIXAS_KM, PREFERENCIAS_CONTATO, TIPOS_VEICULO, URGENCIAS } from '../data/opcoes';
import { descreverQuando, descreverVeiculo, listaSintomas, nomesServicos } from '../lib/mensagem';
import { mascararTelefone } from '../lib/telefone';
import type { Respostas, StepId } from '../wizard/types';

interface Props {
  r: Respostas;
  cfg: OficinaConfig;
  onEditar: (etapa: StepId) => void;
}

interface BlocoProps {
  titulo: string;
  icone: LucideIcon;
  etapa: StepId;
  onEditar: Props['onEditar'];
  children: ReactNode;
}

function Bloco({ titulo, icone: Icone, etapa, onEditar, children }: BlocoProps) {
  return (
    <div className="flex items-start gap-3.5 px-4 py-4">
      <span
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700"
        aria-hidden="true"
      >
        <Icone className="size-5" />
      </span>
      <div className="min-w-0 flex-1 pt-0.5">
        <dt className="text-[13px] font-medium text-tinta-suave">{titulo}</dt>
        <dd className="mt-0.5 break-words text-[15px] font-semibold leading-snug text-tinta">
          {children}
        </dd>
      </div>
      <button
        type="button"
        onClick={() => onEditar(etapa)}
        className="pressionavel -mr-2 -mt-1 inline-flex min-h-12 shrink-0 items-center rounded-full px-3.5 text-[14px] font-bold text-primaria hover:bg-primaria-suave"
        aria-label={`Editar ${titulo.toLowerCase()}`}
      >
        Editar
      </button>
    </div>
  );
}

export function ReviewSummary({ r, cfg, onEditar }: Props) {
  const v = r.veiculo;
  const sintomas = listaSintomas(r);
  const descricao = r.descricao.trim();
  const secundario = (texto: ReactNode) => (
    <span className="mt-0.5 block text-[14px] font-normal text-tinta-suave">{texto}</span>
  );
  return (
    <dl className="divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white shadow-cartao ring-1 ring-borda">
      <Bloco titulo="Veículo" icone={CarFront} etapa="tipo" onEditar={onEditar}>
        {descreverVeiculo(r)}
        {secundario(
          [v.tipo && TIPOS_VEICULO[v.tipo], v.km && FAIXAS_KM[v.km]].filter(Boolean).join(' · '),
        )}
      </Bloco>
      <Bloco titulo="Serviços" icone={ListChecks} etapa="servicos" onEditar={onEditar}>
        {nomesServicos(r, cfg).join(', ')}
      </Bloco>
      <Bloco titulo="Sintomas" icone={MessageSquareText} etapa="sintomas" onEditar={onEditar}>
        {sintomas.length > 0
          ? sintomas.join(', ')
          : !descricao && <span className="font-normal text-tinta-suave">Nenhum informado</span>}
        {descricao && secundario(<span className="italic">“{descricao}”</span>)}
      </Bloco>
      <Bloco titulo="Situação" icone={Siren} etapa="urgencia" onEditar={onEditar}>
        {r.urgencia && URGENCIAS[r.urgencia].titulo}
      </Bloco>
      <Bloco titulo="Disponibilidade" icone={CalendarDays} etapa="quando" onEditar={onEditar}>
        {descreverQuando(r)}
      </Bloco>
      <Bloco titulo="Contato" icone={UserRound} etapa="dados" onEditar={onEditar}>
        {r.contato.nome}
        {secundario(
          `${mascararTelefone(r.contato.whatsapp)}${
            r.contato.preferencia
              ? ` · prefere ${PREFERENCIAS_CONTATO[r.contato.preferencia].toLowerCase()}`
              : ''
          }`,
        )}
      </Bloco>
    </dl>
  );
}
