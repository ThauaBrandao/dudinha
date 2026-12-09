/**
 * npm run senha -- "12/03/2023"
 * Imprime o SHA-256 da resposta normalizada, para colar em senha.respostaHash.
 */
import { normalizarResposta, sha256Hex } from "../lib/hash";

const resposta = process.argv.slice(2).join(" ");
if (!resposta.trim()) {
  console.error('Uso: npm run senha -- "sua resposta"');
  process.exit(1);
}
const normalizada = normalizarResposta(resposta);
console.log(`Resposta normalizada: ${normalizada}`);
console.log(`Cole em content/conteudo.json → senha.respostaHash:\n\n${sha256Hex(normalizada)}\n`);
