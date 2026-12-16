import { formatarDataCurta, formatarDataLonga, formatarDiaEMes, formatarNumero, rotuloDoMarco } from "@/lib/datas";

describe("rotuloDoMarco", () => {
  it("mostra a previsão em texto livre quando existe", () => {
    expect(rotuloDoMarco({ quando: "fim de dezembro ou começo de janeiro" })).toBe(
      "fim de dezembro ou começo de janeiro",
    );
  });

  it("a previsão em texto livre vence a data", () => {
    expect(rotuloDoMarco({ data: "2027", quando: "virada do ano" })).toBe("virada do ano");
  });

  it("sem previsão, usa a data por extenso (ou só o ano)", () => {
    expect(rotuloDoMarco({ data: "2026-12-11" })).toBe("11 de dezembro de 2026");
    expect(rotuloDoMarco({ data: "2027" })).toBe("2027");
  });

  it("sem data nem previsão, diz que não há data prevista", () => {
    expect(rotuloDoMarco({})).toBe("sem data prevista");
  });
});

describe("formatarDataLonga", () => {
  it("escreve por extenso em pt-BR", () => {
    expect(formatarDataLonga("2023-03-12")).toBe("12 de março de 2023");
    expect(formatarDataLonga("2024-01-01")).toBe("1º de janeiro de 2024");
  });

  it("não muda o dia por causa do fuso", () => {
    expect(formatarDataLonga("2023-12-31")).toBe("31 de dezembro de 2023");
  });

  it("mostra só o ano quando a data é só o ano", () => {
    expect(formatarDataLonga("2027")).toBe("2027");
  });
});

describe("formatarDiaEMes", () => {
  it("escreve dia e mês, sem o ano", () => {
    expect(formatarDiaEMes("2026-12-25")).toBe("25 de dezembro");
    expect(formatarDiaEMes("2027-01-01")).toBe("1º de janeiro");
  });
});

describe("formatarDataCurta", () => {
  it("usa mês abreviado", () => {
    expect(formatarDataCurta("2023-03-12")).toBe("12 mar 2023");
  });

  it("mostra só o ano quando a data é só o ano", () => {
    expect(formatarDataCurta("2027")).toBe("2027");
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
