import type { Conteudo } from "./schema";

/** Ordem da rolagem (seção 4 da spec). */
export const ORDEM_SECOES = [
  "capa",
  "historia",
  "memorias",
  "motivos",
  "lugares",
  "quiz",
  "sonhos",
  "carta",
  "estante",
  "vales",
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
  sonhos: "Nossos sonhos",
  carta: "A carta",
  estante: "Presente de Natal",
  vales: "Vales",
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
    // ainda sem componente na página: listá-los criava capítulos fantasmas na navegação e na numeração
    lugares: false,
    quiz: false,
    sonhos: false,
    carta: Boolean(c.carta?.texto),
    estante: Boolean(c.estante),
    vales: (c.vales?.lista.length ?? 0) > 0,
    pedido: c.pedido.ativo,
    fim: true,
  };
  return ORDEM_SECOES.filter((id) => tem[id]);
}
