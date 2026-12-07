import type { OficinaConfig } from '../config/types';
import { FAIXAS_KM, PREFERENCIAS_CONTATO, TURNOS, URGENCIAS } from '../data/opcoes';
import { MARCA_OUTRA } from '../data/marcas';
import type { Respostas } from '../wizard/types';
import { formatarDiaMensagem } from './datas';
import { mascararTelefone } from './telefone';

const SAUDACAO_PADRAO = 'Olá, {oficina}! Gostaria de agendar uma avaliação 🔧';
const FECHAMENTO = 'Pode me confirmar um horário? Obrigado!';

const EMOJI_VEICULO = { carro: '🚗', moto: '🏍️', utilitario: '🛻' } as const;

const limpar = (s?: string) => (s ?? '').replace(/\s+/g, ' ').trim();

export function nomeMarca(r: Respostas): string {
  const { marca, marcaOutra } = r.veiculo;
  return marca === MARCA_OUTRA ? limpar(marcaOutra) : limpar(marca);
}

export function descreverVeiculo(r: Respostas): string {
  const v = r.veiculo;
  return [nomeMarca(r), limpar(v.modelo), limpar(v.motorizacao), v.ano ? String(v.ano) : '']
    .filter(Boolean)
    .join(' ');
}

export function nomesServicos(r: Respostas, cfg: OficinaConfig): string[] {
  return r.servicos.map((id) => cfg.servicos.find((s) => s.id === id)?.nome ?? id);
}

/** Sintomas na ordem dos serviços escolhidos, sem repetição. */
export function listaSintomas(r: Respostas): string[] {
  const todos = r.servicos.flatMap((id) => r.sintomas[id] ?? []);
  return [...new Set(todos)];
}

/** "ter 08/12, qui 10/12 ou sex 11/12 · manhã" / "Qualquer dia · tarde" */
export function descreverQuando(r: Respostas): string {
  const { dias, qualquerDia, turno } = r.quando;
  const lista = [...dias].sort().map(formatarDiaMensagem);
  const quando = qualquerDia
    ? 'Qualquer dia'
    : lista.length > 1
      ? `${lista.slice(0, -1).join(', ')} ou ${lista[lista.length - 1]}`
      : (lista[0] ?? '');
  if (!quando) return '';
  const periodo = turno && turno !== 'tanto_faz' ? TURNOS[turno].toLowerCase() : '';
  return periodo ? `${quando} · ${periodo}` : quando;
}

/**
 * Monta a mensagem de pedido de agendamento enviada para a oficina pelo WhatsApp.
 * Função pura: não depende de DOM, data atual ou estado global.
 */
export function montarMensagem(r: Respostas, cfg: OficinaConfig): string {
  const linhas: string[] = [];
  const saudacao = cfg.mensagens?.saudacao ?? SAUDACAO_PADRAO;
  linhas.push(saudacao.replaceAll('{oficina}', cfg.nome), '');

  const tipo = r.veiculo.tipo;
  const veiculo = descreverVeiculo(r);
  if (veiculo || r.veiculo.km) {
    const km = r.veiculo.km && r.veiculo.km !== 'naosei' ? FAIXAS_KM[r.veiculo.km] : '';
    const emoji = tipo ? EMOJI_VEICULO[tipo] : EMOJI_VEICULO.carro;
    linhas.push(`${emoji} Veículo: ${[veiculo, km].filter(Boolean).join(' · ')}`);
  }

  const servicos = nomesServicos(r, cfg);
  if (servicos.length) linhas.push(`🛠️ Serviços: ${servicos.join(', ')}`);

  const sintomas = listaSintomas(r).join(', ');
  const descricao = limpar(r.descricao);
  if (sintomas || descricao) {
    const partes = [sintomas, descricao ? `"${descricao}"` : ''].filter(Boolean);
    linhas.push(`⚠️ Sintomas: ${partes.join(' — ')}`);
  }

  if (r.urgencia) {
    const alerta = r.urgencia === 'parado' ? ' 🚨' : '';
    linhas.push(`⏱️ Situação: ${URGENCIAS[r.urgencia].titulo}${alerta}`);
  }

  const quando = descreverQuando(r);
  if (quando) linhas.push(`📅 Disponibilidade: ${quando}`);

  const nome = limpar(r.contato.nome);
  const fone = mascararTelefone(r.contato.whatsapp);
  if (nome || fone) {
    const pref =
      r.contato.preferencia === 'ligacao'
        ? ` · prefere ${PREFERENCIAS_CONTATO.ligacao.toLowerCase()}`
        : '';
    linhas.push(`👤 ${[nome, fone].filter(Boolean).join(' · ')}${pref}`);
  }

  linhas.push('', FECHAMENTO);

  return linhas.join('\n');
}
