import { pontosCoracao } from "@/lib/estrelas";

describe("pontosCoracao", () => {
  it("gera n pontos finitos", () => {
    const pts = pontosCoracao(60, 100, 100, 5);
    expect(pts).toHaveLength(60);
    for (const p of pts) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    }
  });

  it("é simétrico em torno do eixo vertical do centro", () => {
    const cx = 200;
    const pts = pontosCoracao(40, cx, 150, 4);
    for (let i = 1; i < 20; i++) {
      const a = pts[i]!;
      const b = pts[40 - i]!;
      expect(a.x - cx).toBeCloseTo(-(b.x - cx), 6);
      expect(a.y).toBeCloseTo(b.y, 6);
    }
  });

  it("cabe na caixa de 16 × 17 unidades vezes a escala", () => {
    const pts = pontosCoracao(100, 0, 0, 10);
    for (const p of pts) {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(160 + 1e-9);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(170);
    }
  });

  it("n = 0 devolve lista vazia", () => {
    expect(pontosCoracao(0, 0, 0, 1)).toEqual([]);
  });
});
