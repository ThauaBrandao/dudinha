import "server-only";
import raw from "./conteudo.json";
import { carregarConteudo } from "./carregar";

/** Conteúdo validado. Se o JSON estiver errado, o build falha com a lista de problemas. */
export const conteudo = carregarConteudo(raw);
