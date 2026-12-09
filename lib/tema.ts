import { gravarJSON, lerJSON } from "./storage";

export type Tema = "claro" | "noite";
const CHAVE = "tema";

/** Script inline (no <head>) que aplica o modo noite antes da primeira pintura. */
export const SCRIPT_TEMA = `try{if(localStorage.getItem("nh:${CHAVE}")==='"noite"')document.documentElement.classList.add("night")}catch(e){}`;

export function temaAtual(): Tema {
  return typeof document !== "undefined" && document.documentElement.classList.contains("night") ? "noite" : "claro";
}

export function aplicarTema(tema: Tema): void {
  document.documentElement.classList.toggle("night", tema === "noite");
  gravarJSON(CHAVE, tema);
}

export const temaSalvo = (): Tema => lerJSON<Tema>(CHAVE, "claro");
