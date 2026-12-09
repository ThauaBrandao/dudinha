import { formatarDataCurta, formatarDataLonga, formatarNumero } from "@/lib/datas";

describe("formatarDataLonga", () => {
  it("escreve por extenso em pt-BR", () => {
    expect(formatarDataLonga("2023-03-12")).toBe("12 de março de 2023");
    expect(formatarDataLonga("2024-01-01")).toBe("1º de janeiro de 2024");
  });

  it("não muda o dia por causa do fuso", () => {
    expect(formatarDataLonga("2023-12-31")).toBe("31 de dezembro de 2023");
  });
});

describe("formatarDataCurta", () => {
  it("usa mês abreviado", () => {
    expect(formatarDataCurta("2023-03-12")).toBe("12 mar 2023");
  });
});

describe("formatarNumero", () => {
  it("separa milhares com ponto, como no Brasil", () => {
    expect(formatarNumero(0)).toBe("0");
    expect(formatarNumero(999)).toBe("999");
    expect(formatarNumero(1000)).toBe("1.000");
    expect(formatarNumero(1234567)).toBe("1.234.567");
    expect(formatarNumero(98_765_432_100)).toBe("98.765.432.100");
  });

  it("lida com negativos e decimais (vírgula)", () => {
    expect(formatarNumero(-1234)).toBe("-1.234");
    expect(formatarNumero(1234.5)).toBe("1.234,5");
  });

  it("bate com o Intl pt-BR para inteiros", () => {
    const intl = new Intl.NumberFormat("pt-BR");
    for (const n of [7, 42, 1000, 31_536_000, 120_000_000]) expect(formatarNumero(n)).toBe(intl.format(n));
  });
});
