import { curiosidades, diferenca, relogioSP, totalDias } from "@/lib/contador";

const d = (s: string) => new Date(s);
const partes = (anos: number, meses: number, dias: number, horas: number, minutos: number, segundos: number) => ({
  anos, meses, dias, horas, minutos, segundos,
});

describe("relogioSP", () => {
  it("converte um instante UTC para o relógio de São Paulo", () => {
    expect(relogioSP(d("2023-03-13T02:00:00Z"))).toEqual({
      ano: 2023, mes: 3, dia: 12, hora: 23, minuto: 0, segundo: 0,
    });
  });

  it("respeita o horário de verão que SP tinha antes de 2019", () => {
    // Dezembro de 2018: SP estava em UTC-2.
    expect(relogioSP(d("2018-12-01T12:00:00Z")).hora).toBe(10);
  });
});

describe("diferenca", () => {
  const inicio = d("2023-03-12T20:30:00-03:00");

  it("um ano exato", () => {
    expect(diferenca(inicio, d("2024-03-12T20:30:00-03:00"))).toEqual(partes(1, 0, 0, 0, 0, 0));
  });

  it("um segundo antes de completar um ano", () => {
    expect(diferenca(inicio, d("2024-03-12T20:29:59-03:00"))).toEqual(partes(0, 11, 28, 23, 59, 59));
  });

  it("virada de mês às 23:59:59 de São Paulo", () => {
    expect(diferenca(inicio, d("2023-04-30T23:59:59-03:00"))).toEqual(partes(0, 1, 18, 3, 29, 59));
    expect(diferenca(inicio, d("2023-05-01T00:00:00-03:00"))).toEqual(partes(0, 1, 18, 3, 30, 0));
  });

  it("início em 29/02: o aniversário em ano não bissexto cai em 28/02", () => {
    const bissexto = d("2024-02-29T12:00:00-03:00");
    expect(diferenca(bissexto, d("2025-02-28T11:59:59-03:00"))).toEqual(partes(0, 11, 29, 23, 59, 59));
    expect(diferenca(bissexto, d("2025-02-28T12:00:00-03:00"))).toEqual(partes(1, 0, 0, 0, 0, 0));
    expect(diferenca(bissexto, d("2025-03-01T12:00:00-03:00"))).toEqual(partes(1, 0, 1, 0, 0, 0));
  });

  it("início no dia 31: o mesversário de fevereiro cai no último dia", () => {
    const dia31 = d("2024-01-31T10:00:00-03:00");
    expect(diferenca(dia31, d("2024-02-29T09:59:59-03:00"))).toEqual(partes(0, 0, 28, 23, 59, 59));
    expect(diferenca(dia31, d("2024-02-29T10:00:00-03:00"))).toEqual(partes(0, 1, 0, 0, 0, 0));
    // Março tem 31: o mesversário volta a ser no dia 31.
    expect(diferenca(dia31, d("2024-03-31T10:00:00-03:00"))).toEqual(partes(0, 2, 0, 0, 0, 0));
  });

  it("agora antes do início → tudo zero, nunca negativo", () => {
    expect(diferenca(inicio, d("2020-01-01T00:00:00-03:00"))).toEqual(partes(0, 0, 0, 0, 0, 0));
  });

  it("o mesmo instante escrito em fusos diferentes dá o mesmo resultado", () => {
    expect(diferenca(inicio, d("2024-03-12T23:30:00Z"))).toEqual(partes(1, 0, 0, 0, 0, 0));
  });
});

describe("totalDias", () => {
  it("conta 366 dias no ano que inclui 29/02/2024", () => {
    expect(totalDias(d("2023-03-12T20:30:00-03:00"), d("2024-03-12T20:30:00-03:00"))).toBe(366);
  });

  it("nunca é negativo", () => {
    expect(totalDias(d("2024-01-01T00:00:00-03:00"), d("2023-01-01T00:00:00-03:00"))).toBe(0);
  });
});

describe("curiosidades", () => {
  it("conta fins de semana pelos sábados do calendário de SP", () => {
    // Segunda a segunda: um sábado no meio.
    expect(curiosidades(d("2024-03-04T10:00:00-03:00"), d("2024-03-11T10:00:00-03:00")).finsDeSemana).toBe(1);
    // Começou num sábado: esse sábado conta.
    expect(curiosidades(d("2024-03-09T10:00:00-03:00"), d("2024-03-09T20:00:00-03:00")).finsDeSemana).toBe(1);
  });

  it("batidas a 75 bpm", () => {
    const c = curiosidades(d("2024-01-01T00:00:00-03:00"), d("2024-03-01T00:00:00-03:00"));
    expect(c.dias).toBe(60);
    expect(c.batidas).toBe(60 * 24 * 60 * 75);
  });

  it("conta as luas cheias que aconteceram de verdade, não dias ÷ 29,53", () => {
    // 58 dias ÷ 29,53 = 1,96 → a média dava 1, mas houve duas luas cheias: 26/10 e 24/11.
    const c = curiosidades(d("2026-10-18T00:00:00-03:00"), d("2026-12-15T12:00:00-03:00"));
    expect(c.luasCheias).toBe(2);
  });
});
