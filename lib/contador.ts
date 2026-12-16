/**
 * Contador do namoro no relógio de parede de São Paulo.
 * Usa Intl (base de fusos do navegador), então cobre o horário de verão anterior a 2019.
 */
import { luasCheiasEntre } from "./lua";

export const FUSO = "America/Sao_Paulo";

export type Relogio = { ano: number; mes: number; dia: number; hora: number; minuto: number; segundo: number };
export type Partes = { anos: number; meses: number; dias: number; horas: number; minutos: number; segundos: number };

const ZERO: Partes = { anos: 0, meses: 0, dias: 0, horas: 0, minutos: 0, segundos: 0 };
const DIA_MS = 86_400_000;
const BPM = 75;

let formatador: Intl.DateTimeFormat | null = null;

export function relogioSP(instante: Date): Relogio {
  formatador ??= new Intl.DateTimeFormat("en-US", {
    timeZone: FUSO,
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  });
  const p: Record<string, number> = {};
  for (const { type, value } of formatador.formatToParts(instante)) p[type] = Number(value);
  return {
    ano: p.year!,
    mes: p.month!,
    dia: p.day!,
    hora: p.hour! % 24,
    minuto: p.minute!,
    segundo: p.second!,
  };
}

/** Relógio de parede como milissegundos "fingindo UTC" (sem saltos de horário de verão). */
export function paraMs(r: Relogio): number {
  return Date.UTC(r.ano, r.mes - 1, r.dia, r.hora, r.minuto, r.segundo);
}

export function diasNoMes(ano: number, mes: number): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

/** Soma k meses ao relógio, prendendo o dia ao último dia do mês quando ele não existe. */
export function adicionarMeses(r: Relogio, k: number): Relogio {
  const total = r.mes - 1 + k;
  const ano = r.ano + Math.floor(total / 12);
  const mes = (((total % 12) + 12) % 12) + 1;
  return { ...r, ano, mes, dia: Math.min(r.dia, diasNoMes(ano, mes)) };
}

/** Meses completos entre os dois relógios (sempre ≥ 0). */
export function mesesCompletos(a: Relogio, b: Relogio): number {
  const fim = paraMs(b);
  if (fim <= paraMs(a)) return 0;
  let k = (b.ano - a.ano) * 12 + (b.mes - a.mes);
  while (k > 0 && paraMs(adicionarMeses(a, k)) > fim) k--;
  return Math.max(0, k);
}

export function diferenca(inicio: Date, agora: Date): Partes {
  const a = relogioSP(inicio);
  const b = relogioSP(agora);
  if (paraMs(b) <= paraMs(a)) return { ...ZERO };

  const k = mesesCompletos(a, b);
  let resto = Math.floor((paraMs(b) - paraMs(adicionarMeses(a, k))) / 1000);
  const dias = Math.floor(resto / 86_400);
  resto -= dias * 86_400;
  const horas = Math.floor(resto / 3600);
  resto -= horas * 3600;
  const minutos = Math.floor(resto / 60);
  return { anos: Math.floor(k / 12), meses: k % 12, dias, horas, minutos, segundos: resto - minutos * 60 };
}

export function totalDias(inicio: Date, agora: Date): number {
  return Math.max(0, Math.floor((paraMs(relogioSP(agora)) - paraMs(relogioSP(inicio))) / DIA_MS));
}

export function totalMeses(inicio: Date, agora: Date): number {
  return mesesCompletos(relogioSP(inicio), relogioSP(agora));
}

/** Sábados (no calendário de SP) entre o dia do início e hoje, inclusive. */
function contarSabados(a: Relogio, b: Relogio): number {
  const diaA = Math.floor(Date.UTC(a.ano, a.mes - 1, a.dia) / DIA_MS);
  const diaB = Math.floor(Date.UTC(b.ano, b.mes - 1, b.dia) / DIA_MS);
  if (diaB < diaA) return 0;
  // 1970-01-01 foi quinta-feira (dia 0); sábado ≡ 2 (mod 7).
  const sabadosAte = (n: number) => Math.floor((n - 2) / 7) + 1;
  return sabadosAte(diaB) - sabadosAte(diaA - 1);
}

export type Curiosidades = { dias: number; batidas: number; finsDeSemana: number; luasCheias: number };

export function curiosidades(inicio: Date, agora: Date): Curiosidades {
  const a = relogioSP(inicio);
  const b = relogioSP(agora);
  const segundos = Math.max(0, Math.floor((paraMs(b) - paraMs(a)) / 1000));
  const dias = Math.floor(segundos / 86_400);
  return {
    dias,
    batidas: Math.floor((segundos * BPM) / 60),
    finsDeSemana: paraMs(b) < paraMs(a) ? 0 : contarSabados(a, b),
    luasCheias: luasCheiasEntre(inicio, agora),
  };
}
