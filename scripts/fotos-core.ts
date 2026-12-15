import sharp from "sharp";

export const LADO_MAXIMO = 1920;
// As fotos chegam já comprimidas (JPEG do WhatsApp) e este WebP é servido como está
// (ver components/ui/photo.tsx). Abaixo de ~90 a recompressão borra cabelo e pele.
export const QUALIDADE = 90;

export type FotoOtimizada = {
  buffer: Buffer;
  width: number;
  height: number;
  blurDataURL: string;
};

/**
 * Converte para WebP (máx. 1920 px no maior lado, qualidade 90),
 * aplica a rotação do EXIF e descarta TODOS os metadados (EXIF/GPS/ICC).
 */
export async function otimizarFoto(entrada: Buffer): Promise<FotoOtimizada> {
  // .rotate() sem argumento usa a orientação do EXIF antes de descartá-lo.
  // O sharp não copia metadados para a saída a menos que se peça withMetadata().
  const { data, info } = await sharp(entrada, { failOn: "none" })
    .rotate()
    .resize({ width: LADO_MAXIMO, height: LADO_MAXIMO, fit: "inside", withoutEnlargement: true })
    .webp({ quality: QUALIDADE, effort: 5 })
    .toBuffer({ resolveWithObject: true });

  const blur = await sharp(data).resize(16, 16, { fit: "inside" }).webp({ quality: 40 }).toBuffer();

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    blurDataURL: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}
