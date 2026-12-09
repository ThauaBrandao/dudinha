import type { Conteudo } from "./schema";

/** Ordem da rolagem (seção 4 da spec). */
export const ORDEM_SECOES = [
  "capa",
  "historia",
  "memorias",
  "motivos",
  "lugares",
  "quiz",
  "cupons",
  "sonhos",
  "carta",
  "pedido",
  "fim",
] as const;

export type SecaoId = (typeof ORDEM_SECOES)[number];

export const ROTULOS: Record<SecaoId, string> = {
  capa: "Capa",
  historia: "Nossa história",
  memorias: "Memórias",
  motivos: "Motivos",
  lugares: "Nossos lugares",
  quiz: "Quiz do casal",
  cupons: "Cupons de amor",
  sonhos: "Nossos sonhos",
  carta: "A carta",
  pedido: "Uma pergunta",
  fim: "Fim (por enquanto)",
};

/** Seções que têm conteúdo, na ordem da rolagem. */
export function secoesAtivas(c: Conteudo): SecaoId[] {
  const tem: Record<SecaoId, boolean> = {
    capa: true,
    historia: c.linhaDoTempo.length > 0,
    memorias: c.galeria.length > 0,
    motivos: c.motivos.length > 0,
    lugares: c.lugares.length > 0,
    quiz: c.quiz.length > 0,
    cupons: c.cupons.length > 0,
    sonhos: c.sonhos.length > 0,
    carta: Boolean(c.carta?.texto),
    pedido: c.pedido.ativo,
    fim: true,
  };
  return ORDEM_SECOES.filter((id) => tem[id]);
}
