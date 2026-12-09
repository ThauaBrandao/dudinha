import { aleatorio, rotacaoPolaroid } from "@/lib/aleatorio";

describe("aleatorio", () => {
  it("é determinístico e fica em [0, 1)", () => {
    for (let s = 0; s < 200; s++) {
      const v = aleatorio(s);
      expect(v).toBe(aleatorio(s));
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });
});

describe("rotacaoPolaroid", () => {
  it("dá sempre o mesmo ângulo para o mesmo índice (sem erro de hidratação)", () => {
    expect(rotacaoPolaroid(3)).toBe(rotacaoPolaroid(3));
  });

  it("fica entre -6° e 6° e varia entre fotos vizinhas", () => {
    const angulos = Array.from({ length: 40 }, (_, i) => rotacaoPolaroid(i));
    for (const a of angulos) {
      expect(a).toBeGreaterThanOrEqual(-6);
      expect(a).toBeLessThanOrEqual(6);
    }
    expect(new Set(angulos).size).toBeGreaterThan(20);
  });

  it("nunca deixa a foto quase reta (|ângulo| ≥ 1,5°)", () => {
    for (let i = 0; i < 40; i++) expect(Math.abs(rotacaoPolaroid(i))).toBeGreaterThanOrEqual(1.5);
  });
});
