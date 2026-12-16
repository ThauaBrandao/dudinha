/**
 * Vales: um novo a cada `intervaloDias`, a partir do `inicio`, na ordem da lista.
 * Calendário fixo (o nº k libera em inicio + intervaloDias × k) e acumulativo: o mesmo vale em qualquer
 * aparelho, e nenhum se perde se ela sumir por semanas. Dias AAAA-MM-DD no relógio de São Paulo.
 */
import type { Vale, Vales } from "@/content/schema";
import { diasEntre, normalizarDia, somarDias } from "@/lib/bloqueio";
import { formatarDataCurta, formatarDataLonga, formatarDiaEMes } from "@/lib/datas";

export type Situacao =
  | { tipo: "antes"; abreEm: string; dias: number }
  | { tipo: "disponivel"; quantos: number }
  | { tipo: "esperando"; abreEm: string; dias: number; progresso: number }
  | { tipo: "fim" };

/** Dia em que o vale nº k (a partir de 0) libera. */
export function liberaEm(v: Vales, k: number): string {
  return somarDias(v.inicio, v.intervaloDias * k);
}

export function quantosLiberados(v: Vales, hoje: string): number {
  const passados = diasEntre(v.inicio, hoje);
  if (passados < 0) return 0;
  return Math.min(v.lista.length, Math.floor(passados / v.intervaloDias) + 1);
}

/** O que sai do próximo papel: o primeiro da lista que ela ainda não abriu. */
export function proximoVale(v: Vales, abertos: readonly string[]): Vale | null {
  return v.lista.find((item) => !abertos.includes(item.id)) ?? null;
}

export function situacao(v: Vales, abertos: readonly string[], hoje: string): Situacao {
  const n = v.lista.length;
  const a = v.lista.filter((item) => abertos.includes(item.id)).length;
  const lib = quantosLiberados(v, hoje);
  if (a >= n) return { tipo: "fim" };
  if (lib > a) return { tipo: "disponivel", quantos: lib - a };
  if (lib === 0 && a === 0) return { tipo: "antes", abreEm: v.inicio, dias: diasEntre(hoje, v.inicio) };
  const abreEm = liberaEm(v, Math.max(lib, a));
  const dias = diasEntre(hoje, abreEm);
  const progresso = Math.min(1, Math.max(0, (v.intervaloDias - dias) / v.intervaloDias));
  return { tipo: "esperando", abreEm, dias, progresso };
}

const EXTENSO = [
  "zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove", "dez",
  "onze", "doze", "treze", "quatorze", "quinze", "dezesseis", "dezessete", "dezoito", "dezenove", "vinte",
];

/** 11 → "onze" (até vinte; depois, o número). */
export function porExtenso(n: number): string {
  return EXTENSO[n] ?? String(n);
}

const DUAS_SEMANAS = 14;

export function subtituloDosVales(intervaloDias: number): string {
  return intervaloDias === DUAS_SEMANAS ? "um de cada vez, de duas em duas semanas" : `um a cada ${intervaloDias} dias`;
}

export function introDosVales(n: number, intervaloDias: number): string {
  const ritmo = intervaloDias === DUAS_SEMANAS ? "De duas em duas semanas" : `A cada ${intervaloDias} dias`;
  return (
    `Escondi ${porExtenso(n)} ${n === 1 ? "vale" : "vales"} aqui. ${ritmo}, libera um. ` +
    "Você escolhe o papelzinho e só descobre o que ganhou na hora de raspar."
  );
}

/** Aviso ao tocar num papel trancado (no tom do aviso das cartas, escolhido pelo Thauã). */
export function avisoDoVale(abreEm: string, intervaloDias: number): { titulo: string; texto: string } {
  const ritmo = intervaloDias === DUAS_SEMANAS ? "duas semanas" : `${intervaloDias} dias`;
  return {
    titulo: "Ei, curiosa!",
    texto: `O próximo vale só libera em ${formatarDiaEMes(abreEm)}. Um a cada ${ritmo}, combinado? 😌`,
  };
}

export function textoDoStatus(s: Situacao): { grande: string; pequeno: string } {
  switch (s.tipo) {
    case "antes":
      return { grande: `O primeiro vale chega em ${formatarDiaEMes(s.abreEm)}`, pequeno: "" };
    case "disponivel":
      return {
        grande:
          s.quantos === 1 ? "Tem um vale esperando você" : `Tem ${porExtenso(s.quantos)} vales esperando você`,
        pequeno: "escolhe um papelzinho ali em cima",
      };
    case "esperando":
      return {
        grande: s.dias === 1 ? "O próximo vale libera amanhã" : `O próximo vale libera em ${s.dias} dias`,
        pequeno: formatarDiaEMes(s.abreEm),
      };
    case "fim":
      return { grande: "Você já abriu todos os vales", pequeno: "(por enquanto)" };
  }
}

/** "2027-01-12" → "Pedido · 12 jan". */
export function rotuloDoCarimbo(dia: string): string {
  // formatarDataCurta: "12 jan 2027" → sem o ano.
  return `Pedido · ${formatarDataCurta(dia).split(" ").slice(0, 2).join(" ")}`;
}

export function linkDoVale(numero: string, vale: Vale): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(`Quero usar meu Vale ${vale.titulo} ${vale.emoji}!`)}`;
}

/** Linha do build, para o Thauã conferir as datas antes de publicar. */
export function logDosVales(v: Vales): string {
  const ultimo = liberaEm(v, Math.max(0, v.lista.length - 1));
  return `Vales: o primeiro libera em ${formatarDataLonga(v.inicio)}; o último, em ${formatarDataLonga(ultimo)}.`;
}

/** Ids salvos → só os que existem na lista, sem repetição, na ordem em que ela abriu. */
export function normalizarAbertos(bruto: unknown, ids: readonly string[]): string[] {
  if (!Array.isArray(bruto)) return [];
  const vistos: string[] = [];
  for (const id of bruto) {
    if (typeof id === "string" && ids.includes(id) && !vistos.includes(id)) vistos.push(id);
  }
  return vistos;
}

/** { id: dia } salvo → só vales que não repetem, com dia válido. */
export function normalizarUsados(bruto: unknown, idsQueNaoRepetem: readonly string[]): Record<string, string> {
  if (bruto === null || typeof bruto !== "object" || Array.isArray(bruto)) return {};
  const usados: Record<string, string> = {};
  for (const [id, valor] of Object.entries(bruto)) {
    const dia = normalizarDia(valor);
    if (dia && idsQueNaoRepetem.includes(id)) usados[id] = dia;
  }
  return usados;
}
