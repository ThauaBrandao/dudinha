/**
 * Bloqueio das cartas "abra quando terminar": no máximo uma carta nova por intervalo.
 * Tudo em dias de calendário (AAAA-MM-DD) no relógio de São Paulo, como o contador.
 */
import type { Bloqueio } from "@/content/schema";
import { relogioSP } from "@/lib/contador";
import { formatarDiaEMes } from "@/lib/datas";

const DIA_MS = 86_400_000;
const FORMATO_DIA = /^\d{4}-\d{2}-\d{2}$/;

/** Quanto falta para a próxima carta nova: o dia em que ela destrava e os dias até lá (≥ 1). */
export type Trava = { abreEm: string; dias: number };

const doisDigitos = (n: number) => String(n).padStart(2, "0");

function paraUTC(dia: string): number {
  const [a, m, d] = dia.split("-").map(Number);
  return Date.UTC(a!, m! - 1, d!);
}

function deUTC(ms: number): string {
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${doisDigitos(dt.getUTCMonth() + 1)}-${doisDigitos(dt.getUTCDate())}`;
}

/** O dia (AAAA-MM-DD) no relógio de parede de São Paulo. */
export function diaSP(instante: Date): string {
  const r = relogioSP(instante);
  return `${r.ano}-${doisDigitos(r.mes)}-${doisDigitos(r.dia)}`;
}

/** Soma dias no calendário, sem fuso. */
export function somarDias(dia: string, n: number): string {
  return deUTC(paraUTC(dia) + n * DIA_MS);
}

/** Dias de calendário de `de` até `ate` (negativo se `ate` vier antes). */
export function diasEntre(de: string, ate: string): number {
  return Math.round((paraUTC(ate) - paraUTC(de)) / DIA_MS);
}

/** Valor salvo → dia AAAA-MM-DD que existe, ou null para qualquer outra coisa. */
export function normalizarDia(bruto: unknown): string | null {
  if (typeof bruto !== "string" || !FORMATO_DIA.test(bruto)) return null;
  return somarDias(bruto, 0) === bruto ? bruto : null;
}

/** Dia em que a primeira carta destrava. */
export function primeiraAbertura(b: Bloqueio): string {
  return somarDias(b.inicio, b.intervaloDias);
}

/** A trava das cartas ainda não abertas, ou null se uma carta nova já pode abrir (ou se não há bloqueio). */
export function travaDasCartas(b: Bloqueio | undefined, ultimaCarta: string | null, hoje: string): Trava | null {
  if (!b) return null;
  const base = ultimaCarta && ultimaCarta > b.inicio ? ultimaCarta : b.inicio;
  const abreEm = somarDias(base, b.intervaloDias);
  if (hoje >= abreEm) return null;
  return { abreEm, dias: Math.round((paraUTC(abreEm) - paraUTC(hoje)) / DIA_MS) };
}

/** Linha acima dos envelopes. */
export function linhaDaTrava(t: Trava): string {
  const dia = formatarDiaEMes(t.abreEm);
  return t.dias === 1
    ? `A próxima carta abre amanhã, ${dia}.`
    : `A próxima carta abre em ${dia} (daqui a ${t.dias} dias).`;
}

function cadencia(intervaloDias: number): string {
  if (intervaloDias === 7) return "Uma por semana";
  if (intervaloDias === 1) return "Uma por dia";
  return `Uma a cada ${intervaloDias} dias`;
}

/** Aviso ao tocar numa carta trancada (texto escolhido pelo Thauã). */
export function avisoDaTrava(t: Trava, intervaloDias: number): { titulo: string; texto: string } {
  return {
    titulo: "Ei, curiosa!",
    texto: `A próxima carta só abre em ${formatarDiaEMes(t.abreEm)}. ${cadencia(intervaloDias)}, combinado? 😌`,
  };
}
