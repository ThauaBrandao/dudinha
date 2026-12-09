import manifestoGerado from "./fotos.gerado.json";
import { resolverFoto, type FotoInfo, type Manifesto } from "@/lib/fotos";

const manifesto = manifestoGerado as Manifesto;

/** Versão otimizada da foto citada no conteudo.json (ou null se ainda não existe). */
export function foto(caminho: string | undefined): FotoInfo | null {
  return resolverFoto(caminho, manifesto);
}
