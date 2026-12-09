import { statSync } from "node:fs";
import path from "node:path";

const PUBLIC = path.join(process.cwd(), "public");

/**
 * O arquivo existe em public/? (ex.: "/audio/nossa-musica.mp3")
 * Roda no build, no servidor: assim a página não tenta carregar o que ainda não foi colocado
 * (um 404 no console do celular dela e um player que não toca). Nunca olha fora de public/.
 */
export function existeEmPublic(caminho: string): boolean {
  const alvo = path.resolve(PUBLIC, `.${path.posix.normalize(`/${caminho}`)}`);
  if (!alvo.startsWith(PUBLIC + path.sep)) return false;
  try {
    return statSync(alvo).isFile();
  } catch {
    return false;
  }
}
