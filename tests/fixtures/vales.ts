import type { Vales } from "@/content/schema";

/** Três vales, a partir de 16/12/2026, um a cada 14 dias (16/12, 30/12, 13/01). */
export function valesDeTeste(): Vales {
  return {
    inicio: "2026-12-16",
    intervaloDias: 14,
    lista: [
      {
        id: "mcdonalds",
        emoji: "🍟",
        titulo: "McDonald's",
        descricao: "Um McMeltzinho com muito cheddarrrrrrr",
        repete: false,
      },
      {
        id: "beijinho",
        emoji: "😘",
        titulo: "Beijinho",
        descricao: "Resgate presencial. Pode cobrar quantas vezes quiser.",
        repete: true,
      },
      {
        id: "cinema",
        emoji: "🎬",
        titulo: "Cinema",
        descricao: "Um filminho de terror ou de romance? Eu pago a pipoca e os ingressos!!",
        repete: false,
      },
    ],
  };
}
