import { romano } from "@/lib/romano";

describe("romano", () => {
  it.each([
    [1, "I"],
    [4, "IV"],
    [9, "IX"],
    [11, "XI"],
    [14, "XIV"],
    [40, "XL"],
  ])("%i vira %s", (n, esperado) => {
    expect(romano(n)).toBe(esperado);
  });

  it("devolve string vazia fora de 1..3999", () => {
    expect(romano(0)).toBe("");
    expect(romano(4000)).toBe("");
  });
});
