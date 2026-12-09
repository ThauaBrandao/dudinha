import { z } from "zod";
import { conteudoSchema, type Conteudo } from "./schema";

z.config(z.locales.pt());

/** Erro de validação do conteudo.json, com um problema por linha. */
export class ErroConteudo extends Error {
  readonly problemas: string[];

  constructor(problemas: string[]) {
    super(
      `content/conteudo.json tem ${problemas.length} problema(s):\n` +
        problemas.map((p) => `  • ${p}`).join("\n"),
    );
    this.name = "ErroConteudo";
    this.problemas = problemas;
  }
}

function valorEm(raiz: unknown, caminho: PropertyKey[]): unknown {
  let atual: unknown = raiz;
  for (const chave of caminho) {
    if (atual === null || typeof atual !== "object") return undefined;
    atual = (atual as Record<PropertyKey, unknown>)[chave];
  }
  return atual;
}

/** Valida e normaliza o conteúdo. Lança ErroConteudo com mensagens claras. */
export function carregarConteudo(raw: unknown): Conteudo {
  const resultado = conteudoSchema.safeParse(raw);
  if (resultado.success) return resultado.data;

  const problemas = resultado.error.issues.map((issue) => {
    const caminho = issue.path.join(".") || "(raiz)";
    const faltando = issue.code === "invalid_type" && valorEm(raw, issue.path) === undefined;
    return `${caminho}: ${faltando ? "campo obrigatório" : issue.message}`;
  });
  throw new ErroConteudo(problemas);
}
