/**
 * npm run fotos
 *
 * Lê as fotos originais de `fotos-originais/` (pasta fora do git e do deploy),
 * gera `public/fotos/<nome>.webp` sem EXIF e atualiza `content/fotos.gerado.json`
 * com dimensões e blur placeholder de cada foto.
 *
 * Fotos soltas em `public/fotos/` que não sejam .webp gerados são MOVIDAS para
 * `fotos-originais/` antes, porque teriam EXIF (com GPS) publicado.
 */
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { chaveFoto, type Manifesto } from "../lib/fotos";
import { otimizarFoto } from "./fotos-core";

const RAIZ = process.cwd();
const ORIGINAIS = path.join(RAIZ, "fotos-originais");
const PUBLICAS = path.join(RAIZ, "public", "fotos");
const MANIFESTO = path.join(RAIZ, "content", "fotos.gerado.json");
const EXTENSOES = /\.(jpe?g|png|webp|avif|tiff?|heic|heif)$/i;

async function lerManifesto(): Promise<Manifesto> {
  try {
    return JSON.parse(await readFile(MANIFESTO, "utf8")) as Manifesto;
  } catch {
    return {};
  }
}

async function moverSoltasDoPublic(manifesto: Manifesto): Promise<void> {
  if (!existsSync(PUBLICAS)) return;
  const geradas = new Set(Object.values(manifesto).map((f) => path.basename(f.src)));
  for (const nome of await readdir(PUBLICAS)) {
    if (!EXTENSOES.test(nome) || geradas.has(nome)) continue;
    const destino = path.join(ORIGINAIS, nome);
    if (existsSync(destino)) continue;
    await rename(path.join(PUBLICAS, nome), destino);
    console.log(`↪ ${nome} estava em public/fotos/ e foi movida para fotos-originais/ (tinha EXIF).`);
  }
}

async function main() {
  await mkdir(ORIGINAIS, { recursive: true });
  await mkdir(PUBLICAS, { recursive: true });

  const anterior = await lerManifesto();
  await moverSoltasDoPublic(anterior);

  // Mantém entradas antigas cujo .webp ainda existe (ex.: clone sem a pasta de originais).
  const manifesto: Manifesto = {};
  for (const [chave, info] of Object.entries(anterior)) {
    if (existsSync(path.join(RAIZ, "public", info.src))) manifesto[chave] = info;
  }

  const arquivos = (await readdir(ORIGINAIS)).filter((n) => EXTENSOES.test(n)).sort();
  if (arquivos.length === 0) {
    console.log("Nenhuma foto em fotos-originais/. Coloque as fotos lá e rode de novo.");
  }

  let ok = 0;
  const falhas: string[] = [];
  for (const nome of arquivos) {
    const chave = chaveFoto(nome);
    if (!chave) continue;
    try {
      const foto = await otimizarFoto(await readFile(path.join(ORIGINAIS, nome)));
      const destino = path.join(PUBLICAS, `${chave}.webp`);
      await writeFile(destino, foto.buffer);

      // Garantia extra de privacidade: o arquivo publicado não pode ter EXIF.
      if ((await sharp(destino).metadata()).exif) throw new Error("EXIF ainda presente");

      manifesto[chave] = {
        src: `/fotos/${chave}.webp`,
        width: foto.width,
        height: foto.height,
        blurDataURL: foto.blurDataURL,
      };
      ok++;
      console.log(`✓ ${nome} → /fotos/${chave}.webp (${foto.width}×${foto.height})`);
    } catch (erro) {
      const dica = /\.hei[cf]$/i.test(nome)
        ? " (HEIC do iPhone: exporte como JPG ou mande pelo WhatsApp e tente de novo)"
        : "";
      falhas.push(`${nome}: ${(erro as Error).message}${dica}`);
    }
  }

  const ordenado = Object.fromEntries(Object.entries(manifesto).sort(([a], [b]) => a.localeCompare(b)));
  await writeFile(MANIFESTO, JSON.stringify(ordenado, null, 2) + "\n");

  console.log(`\n${ok} foto(s) otimizada(s). Manifesto: content/fotos.gerado.json`);
  if (falhas.length) {
    console.error(`\n${falhas.length} falha(s):\n  • ${falhas.join("\n  • ")}`);
    process.exitCode = 1;
  }
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
