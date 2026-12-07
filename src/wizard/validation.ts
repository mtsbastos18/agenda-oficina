import type { OficinaConfig } from '../config/types';
import { ANO_MINIMO } from '../data/anos';
import { MARCA_OUTRA } from '../data/marcas';
import {
  formatarDiaMensagem,
  horarioDoDia,
  isoLocal,
  parseIsoLocal,
  turnosDoDia,
} from '../lib/datas';
import { servicosDisponiveis } from '../lib/servicos';
import { celularValido, telefoneValido } from '../lib/telefone';
import type { Erros, Respostas, StepId } from './types';

export const LIMITE_DESCRICAO = 500;
export const LIMITE_MOTORIZACAO = 40;
/** Até quantos dias a pessoa pode sugerir. */
export const MAX_DIAS = 3;
/** Quantos dias à frente o agendamento alcança. */
export const JANELA_AGENDAMENTO = 30;

export interface ContextoValidacao {
  cfg: OficinaConfig;
  /** Injetado para manter as funções puras/testáveis. */
  hoje: Date;
}

type Validador = (r: Respostas, ctx: ContextoValidacao) => Erros;

const texto = (s?: string) => (s ?? '').trim();

export const validadores: Record<StepId, Validador> = {
  tipo: (r, { cfg }) => {
    if (!r.veiculo.tipo) return { tipo: 'Escolha o tipo de veículo.' };
    if (r.veiculo.tipo === 'moto' && !cfg.atendeMotos)
      return { tipo: 'Esta oficina não atende motos.' };
    return {};
  },

  marca: (r) => {
    if (!r.veiculo.marca) return { marca: 'Escolha a marca.' };
    if (r.veiculo.marca === MARCA_OUTRA && texto(r.veiculo.marcaOutra).length < 2)
      return { marcaOutra: 'Digite o nome da marca.' };
    return {};
  },

  modeloAno: (r, { hoje }) => {
    const e: Erros = {};
    if (texto(r.veiculo.modelo).length < 2) e.modelo = 'Digite o modelo (ex.: Onix, HB20, CG 160).';
    if (texto(r.veiculo.motorizacao).length > LIMITE_MOTORIZACAO)
      e.motorizacao = `Use no máximo ${LIMITE_MOTORIZACAO} caracteres.`;
    const ano = r.veiculo.ano;
    if (!ano) e.ano = 'Escolha o ano.';
    else if (ano < ANO_MINIMO || ano > hoje.getFullYear() + 1) e.ano = 'Ano inválido.';
    return e;
  },

  km: (r) => (r.veiculo.km ? {} : { km: 'Escolha a quilometragem aproximada.' }),

  servicos: (r, { cfg }) => {
    if (r.servicos.length === 0) return { servicos: 'Escolha pelo menos um serviço.' };
    const validos = new Set(servicosDisponiveis(cfg, r.veiculo.tipo).map((s) => s.id));
    if (r.servicos.some((s) => !validos.has(s))) return { servicos: 'Serviço indisponível.' };
    return {};
  },

  sintomas: (r) => {
    const desc = texto(r.descricao);
    if (desc.length > LIMITE_DESCRICAO)
      return { descricao: `Use no máximo ${LIMITE_DESCRICAO} caracteres.` };
    // "Outro serviço" sozinho não diz nada: pede uma descrição.
    if (r.servicos.length === 1 && r.servicos[0] === 'outro' && desc.length < 3)
      return { descricao: 'Conte rapidamente qual serviço você precisa.' };
    return {};
  },

  urgencia: (r) => (r.urgencia ? {} : { urgencia: 'Escolha a situação do veículo.' }),

  quando: (r, { cfg, hoje }) => {
    const e: Erros = {};
    const { dias, qualquerDia, turno } = r.quando;
    if (!qualquerDia && dias.length === 0)
      e.quando = 'Escolha pelo menos um dia (ou "qualquer dia").';
    else if (dias.length > MAX_DIAS) e.quando = `Escolha até ${MAX_DIAS} dias.`;

    const hojeIso = isoLocal(hoje);
    const limite = isoLocal(
      new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + JANELA_AGENDAMENTO),
    );
    for (const iso of dias) {
      const d = parseIsoLocal(iso);
      if (!d || iso < hojeIso || iso > limite) {
        e.quando = 'Um dos dias escolhidos não está mais disponível. Escolha de novo.';
        break;
      }
      const h = horarioDoDia(d, cfg.horario);
      if (!h) {
        e.quando = `A oficina não abre em ${formatarDiaMensagem(iso)}.`;
        break;
      }
      const t = turnosDoDia(h);
      if (turno === 'tarde' && !t.tarde)
        e.turno = `Em ${formatarDiaMensagem(iso)} a oficina só atende de manhã.`;
      if (turno === 'manha' && !t.manha)
        e.turno = `Em ${formatarDiaMensagem(iso)} a oficina só atende à tarde.`;
    }

    if (!turno) e.turno = 'Escolha o turno.';
    return e;
  },

  dados: (r) => {
    const e: Erros = {};
    if (texto(r.contato.nome).length < 2) e.nome = 'Digite seu nome.';
    const ligacao = r.contato.preferencia === 'ligacao';
    const fone = r.contato.whatsapp;
    if (!fone) e.whatsapp = 'Digite seu telefone com DDD.';
    else if (ligacao ? !telefoneValido(fone) : !celularValido(fone))
      e.whatsapp = ligacao
        ? 'Telefone inválido. Use DDD + número.'
        : 'Celular inválido. Use DDD + 9 dígitos, ex.: (11) 98765-4321.';
    if (!r.contato.preferencia) e.preferencia = 'Escolha como prefere ser contatado.';
    return e;
  },

  revisao: () => ({}),
};

export function validarEtapa(id: StepId, r: Respostas, ctx: ContextoValidacao): Erros {
  return validadores[id](r, ctx);
}

export function etapaValida(id: StepId, r: Respostas, ctx: ContextoValidacao): boolean {
  return Object.keys(validarEtapa(id, r, ctx)).length === 0;
}
