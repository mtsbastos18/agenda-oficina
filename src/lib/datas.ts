import type { DiaSemana, HorarioFuncionamento } from '../config/types';

export const DIAS: DiaSemana[] = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sab'];

const NOMES_DIAS: Record<DiaSemana, string> = {
  dom: 'Dom',
  seg: 'Seg',
  ter: 'Ter',
  qua: 'Qua',
  qui: 'Qui',
  sex: 'Sex',
  sab: 'Sáb',
};

/** "2026-12-10" → Date local (sem o deslocamento de fuso do `new Date(iso)`). */
export function parseIsoLocal(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const data = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(data.getTime()) ? null : data;
}

export function isoLocal(data: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${data.getFullYear()}-${p(data.getMonth() + 1)}-${p(data.getDate())}`;
}

export function diaSemana(data: Date): DiaSemana {
  return DIAS[data.getDay()] as DiaSemana;
}

/** Agrupa o horário para exibição: "Seg a Sex: 08:00–18:00". */
export function descreverHorario(horario: HorarioFuncionamento[]): string[] {
  return horario.map((h) => {
    const idx = h.dias.map((d) => DIAS.indexOf(d)).sort((a, b) => a - b);
    const consecutivos = idx.every((v, i) => i === 0 || v === (idx[i - 1] ?? 0) + 1);
    const nomes = idx.map((i) => NOMES_DIAS[DIAS[i] as DiaSemana]);
    const dias =
      consecutivos && nomes.length > 2
        ? `${nomes[0]} a ${nomes[nomes.length - 1]}`
        : nomes.join(', ');
    return `${dias}: ${h.abre}–${h.fecha}`;
  });
}

export function horarioDoDia(
  data: Date,
  horario: HorarioFuncionamento[],
): HorarioFuncionamento | undefined {
  const dia = diaSemana(data);
  return horario.find((h) => h.dias.includes(dia));
}

const minutos = (hhmm: string) => {
  const [h = 0, m = 0] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** Hoje só entra se faltar pelo menos esse tempo para a oficina fechar. */
export const ANTECEDENCIA_MIN = 60;

/**
 * Próximos dias em que a oficina abre, a partir de `agora` (ISO aaaa-mm-dd).
 * Hoje entra se ainda dá tempo de chegar antes de fechar.
 */
export function proximosDiasAbertos(
  horario: HorarioFuncionamento[],
  agora: Date,
  quantidade = 12,
  janelaDias = 30,
): string[] {
  const dias: string[] = [];
  for (let i = 0; i <= janelaDias && dias.length < quantidade; i++) {
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i);
    const h = horarioDoDia(d, horario);
    if (!h) continue;
    if (i === 0 && agora.getHours() * 60 + agora.getMinutes() > minutos(h.fecha) - ANTECEDENCIA_MIN)
      continue;
    dias.push(isoLocal(d));
  }
  return dias;
}

/** Turnos que a oficina atende num dia (ex.: sábado até 12h = só manhã). */
export function turnosDoDia(h: HorarioFuncionamento): { manha: boolean; tarde: boolean } {
  return { manha: minutos(h.abre) < 12 * 60, tarde: minutos(h.fecha) > 12 * 60 };
}

/** Rótulos para o seletor: "Hoje" / "Amanhã" / "Qui", número do dia e mês. */
export function rotuloDia(iso: string, agora: Date): { semana: string; dia: string; mes: string } {
  const d = parseIsoLocal(iso);
  if (!d) return { semana: '', dia: iso, mes: '' };
  const diff = Math.round(
    (d.getTime() - new Date(agora.getFullYear(), agora.getMonth(), agora.getDate()).getTime()) /
      86_400_000,
  );
  const meses = [
    'jan',
    'fev',
    'mar',
    'abr',
    'mai',
    'jun',
    'jul',
    'ago',
    'set',
    'out',
    'nov',
    'dez',
  ];
  return {
    semana: diff === 0 ? 'Hoje' : diff === 1 ? 'Amanhã' : NOMES_DIAS[diaSemana(d)],
    dia: String(d.getDate()),
    mes: meses[d.getMonth()] ?? '',
  };
}

/** "2026-12-10" → "qui 10/12" (para a mensagem). */
export function formatarDiaMensagem(iso: string): string {
  const d = parseIsoLocal(iso);
  if (!d) return iso;
  const p = (n: number) => String(n).padStart(2, '0');
  return `${NOMES_DIAS[diaSemana(d)].toLowerCase()} ${p(d.getDate())}/${p(d.getMonth() + 1)}`;
}
