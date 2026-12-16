import { fracaoRaspada } from "@/components/sections/vales/raspadinha";

describe("fracaoRaspada", () => {
  const pixels = 400;

  it("nada raspado", () => {
    expect(fracaoRaspada(new Uint8ClampedArray(4 * pixels).fill(255))).toBe(0);
  });

  it("tudo raspado", () => {
    expect(fracaoRaspada(new Uint8ClampedArray(4 * pixels).fill(0))).toBe(1);
  });

  it("metade raspada", () => {
    const rgba = new Uint8ClampedArray(4 * pixels).fill(255);
    for (let p = 0; p < pixels / 2; p++) rgba[4 * p + 3] = 0;
    const f = fracaoRaspada(rgba);
    expect(f).toBeGreaterThan(0.45);
    expect(f).toBeLessThan(0.55);
  });
});
