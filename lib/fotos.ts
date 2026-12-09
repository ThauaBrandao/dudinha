export type FotoInfo = {
  src: string;
  width: number;
  height: number;
  blurDataURL: string;
};

export type Manifesto = Record<string, FotoInfo>;

/** Nome-base normalizado: "/fotos/Primeiro Beijo.JPG" → "primeiro-beijo". */
export function chaveFoto(caminho: string): string {
  const nome = caminho.split(/[\\/]/).pop() ?? "";
  const semExtensao = nome.replace(/\.[^.]+$/, "");
  return semExtensao
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Acha a versão otimizada da foto citada no conteudo.json. Sem foto → null. */
export function resolverFoto(caminho: string | undefined, manifesto: Manifesto): FotoInfo | null {
  if (!caminho) return null;
  return manifesto[chaveFoto(caminho)] ?? null;
}
