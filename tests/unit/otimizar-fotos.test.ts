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

describe("otimizarFoto", () => {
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
