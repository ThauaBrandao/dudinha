import { formatarDataCurta, formatarDataLonga } from "@/lib/datas";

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
