import type { ArteEstante, Estante } from "@/content/schema";

/** Texto ainda não escrito pelo Thauã: aparece com o selo "texto de exemplo". */
export const PREFIXO_EXEMPLO = "EXEMPLO:";

/** Cores de lombada para grupos sem arte própria. */
export const PALETA_LOMBADAS: readonly string[] = [
  "#2c5a68",
  "#24495f",
  "#1f3a58",
  "#3a3058",
  "#2b2444",
  "#1e3548",
  "#3b4a5e",
  "#2d2632",
];

const ESPESSURA_PADRAO = 30;

export type TextoMarcado = { texto: string; exemplo: boolean };

export type LivroNaEstante = {
  id: string;
  titulo: string;
  edicao?: string;
  capaDura: boolean;
  grupo: string;
  estojo: boolean;
  arte?: ArteEstante;
  /** Posição dentro do grupo, a partir de 1. */
  posicao: number;
  totalNoGrupo: number;
  dedicatoria: TextoMarcado;
  carta: TextoMarcado;
  cor: string;
  espessura: number;
  /** Soma das espessuras das lombadas anteriores do grupo (para a arte contínua do box). */
  deslocamento: number;
  larguraDoGrupo: number;
};

export function slug(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function marcarTexto(t: string): TextoMarcado {
  const s = t.trim();
  return s.startsWith(PREFIXO_EXEMPLO)
    ? { texto: s.slice(PREFIXO_EXEMPLO.length).trim(), exemplo: true }
    : { texto: s, exemplo: false };
}

export function livrosDaEstante(e: Estante): LivroNaEstante[] {
  const saida: LivroNaEstante[] = [];
  for (const g of e.grupos) {
    const espessuras = g.livros.map((l) => l.lombada.espessura ?? ESPESSURA_PADRAO);
    const larguraDoGrupo = espessuras.reduce((a, b) => a + b, 0);
    let deslocamento = 0;
    g.livros.forEach((l, i) => {
      // O schema garante a dedicatória no livro ou no grupo.
      const dedicatoria = (l.dedicatoria ?? g.dedicatoria)!;
      saida.push({
        id: slug(l.titulo),
        titulo: l.titulo,
        edicao: l.edicao,
        capaDura: l.capaDura,
        grupo: g.nome,
        estojo: g.estojo,
        arte: g.arte,
        posicao: i + 1,
        totalNoGrupo: g.livros.length,
        dedicatoria: marcarTexto(dedicatoria),
        carta: marcarTexto(l.carta),
        cor: l.lombada.cor ?? PALETA_LOMBADAS[saida.length % PALETA_LOMBADAS.length]!,
        espessura: espessuras[i]!,
        deslocamento,
        larguraDoGrupo,
      });
      deslocamento += espessuras[i]!;
    });
  }
  return saida;
}

/** Onde ainda há texto de exemplo, em linguagem de gente (para o aviso do build). */
export function textosDeExemplo(e: Estante): string[] {
  const lista: string[] = [];
  for (const g of e.grupos) {
    if (g.dedicatoria && marcarTexto(g.dedicatoria).exemplo) lista.push(`dedicatória do grupo "${g.nome}"`);
    for (const l of g.livros) {
      if (l.dedicatoria && marcarTexto(l.dedicatoria).exemplo) lista.push(`dedicatória de "${l.titulo}"`);
      if (marcarTexto(l.carta).exemplo) lista.push(`carta de "${l.titulo}"`);
    }
  }
  return lista;
}

export function linkWhatsApp(numero: string, titulo: string): string {
  return `https://wa.me/${numero}?text=${encodeURIComponent(`Terminei *${titulo}*! Abri a carta 💌`)}`;
}

/** Progresso salvo → só ids conhecidos, sem repetir, na ordem da estante. Qualquer lixo vira []. */
export function normalizarLidos(bruto: unknown, ids: readonly string[]): string[] {
  if (!Array.isArray(bruto)) return [];
  const salvos = new Set(bruto.filter((x): x is string => typeof x === "string"));
  return ids.filter((id) => salvos.has(id));
}
