import type { Estante } from "@/content/schema";
import { livrosDaEstante, type LivroNaEstante } from "@/lib/estante";

const TITULOS_BOX = [
  "A Lâmina da Assassina",
  "Trono de Vidro",
  "Coroa da Meia-Noite",
  "Herdeira do Fogo",
  "Rainha das Sombras",
  "Império de Tempestades",
  "Torre do Alvorecer",
  "Reino de Cinzas",
];

/** Estante igual à de verdade (box + Quarta Asa), com textos de exemplo. */
export function estanteDeTeste(): Estante {
  return {
    titulo: "Capítulo de Natal",
    subtitulo: "as próximas páginas são suas",
    vazios: { quantidade: 2, legenda: "os próximos, a gente escolhe junto" },
    cartao: { frase: "Esse presente tem mais uma parte." },
    grupos: [
      {
        nome: "box Trono de Vidro",
        estojo: true,
        arte: "trono-de-vidro",
        dedicatoria: "EXEMPLO: Dedicatória do box.",
        livros: TITULOS_BOX.map((titulo, i) => ({
          titulo,
          capaDura: false,
          carta: `EXEMPLO: Carta do livro ${i + 1}.`,
          lombada: { espessura: 26 + i },
        })),
      },
      {
        nome: "Quarta Asa",
        estojo: false,
        arte: "quarta-asa",
        livros: [
          {
            titulo: "Quarta Asa",
            edicao: "edição especial",
            capaDura: true,
            dedicatoria: "Dedicatória da Quarta Asa.",
            carta: "Carta da Quarta Asa.",
            lombada: { espessura: 40 },
          },
        ],
      },
    ],
  };
}

export function livrosDeTeste(): LivroNaEstante[] {
  return livrosDaEstante(estanteDeTeste());
}

/** Liga ou desliga prefers-reduced-motion no jsdom. */
export function movimentoReduzido(reduzido: boolean): void {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduzido && q.includes("reduce"),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
}
