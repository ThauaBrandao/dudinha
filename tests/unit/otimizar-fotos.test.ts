// @vitest-environment node
import sharp from "sharp";
import { otimizarFoto } from "@/scripts/fotos-core";

async function jpegComGps(largura: number, altura: number) {
  return sharp({
    create: { width: largura, height: altura, channels: 3, background: { r: 224, g: 96, b: 126 } },
  })
    .jpeg()
    .withExif({ IFD0: { Make: "Celular", Model: "Teste" }, IFD3: { GPSLatitudeRef: "S" } })
    .toBuffer();
}

/** Textura parecida com foto (ruído suavizado), com semente fixa: é onde a compressão aparece. */
async function texturaDeFoto(largura: number, altura: number) {
  const px = Buffer.alloc(largura * altura * 3);
  let s = 42;
  for (let i = 0; i < px.length; i++) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    px[i] = s >>> 24;
  }
  return sharp(px, { raw: { width: largura, height: altura, channels: 3 } })
    .blur(1.5)
    .png()
    .toBuffer();
}

/** PSNR em luminância (dB): quanto maior, mais fiel ao original. */
async function psnr(original: Buffer, comprimida: Buffer, largura: number, altura: number) {
  const cinza = (b: Buffer) =>
    sharp(b).resize(largura, altura, { fit: "fill" }).greyscale().raw().toBuffer();
  const [a, b] = await Promise.all([cinza(original), cinza(comprimida)]);
  let soma = 0;
  for (let i = 0; i < a.length; i++) soma += (a[i]! - b[i]!) ** 2;
  return 10 * Math.log10((255 * 255) / (soma / a.length));
}

describe("otimizarFoto", () => {
  it("preserva os detalhes da foto (a qualidade 80 deixava a textura borrada)", async () => {
    const entrada = await texturaDeFoto(800, 600);
    const saida = await otimizarFoto(entrada);
    // Nesta textura: q80 ≈ 38,3 dB, q85 ≈ 39,9 dB, q90 ≈ 41,7 dB.
    expect(await psnr(entrada, saida.buffer, 800, 600)).toBeGreaterThanOrEqual(41);
  });

  it("remove EXIF (incluindo GPS) do arquivo final", async () => {
    const entrada = await jpegComGps(800, 600);
    expect((await sharp(entrada).metadata()).exif).toBeDefined();

    const saida = await otimizarFoto(entrada);
    const meta = await sharp(saida.buffer).metadata();
    expect(meta.exif).toBeUndefined();
    expect(meta.format).toBe("webp");
  });

  it("limita o maior lado a 1920 px sem ampliar fotos pequenas", async () => {
    const grande = await otimizarFoto(await jpegComGps(4000, 3000));
    expect(grande.width).toBe(1920);
    expect(grande.height).toBe(1440);

    const pequena = await otimizarFoto(await jpegComGps(640, 480));
    expect(pequena.width).toBe(640);
  });

  it("gera um blur placeholder em base64", async () => {
    const r = await otimizarFoto(await jpegComGps(800, 600));
    expect(r.blurDataURL).toMatch(/^data:image\/webp;base64,/);
    expect(r.blurDataURL.length).toBeLessThan(1500);
  });
});
