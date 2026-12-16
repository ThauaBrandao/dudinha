import {
  avisoDaTrava,
  diaSP,
  diasEntre,
  linhaDaTrava,
  normalizarDia,
  primeiraAbertura,
  somarDias,
  travaDasCartas,
} from "@/lib/bloqueio";

const b = { inicio: "2026-12-18", intervaloDias: 7 };

describe("diaSP", () => {
  it("usa o dia do relógio de São Paulo, não o de UTC", () => {
    expect(diaSP(new Date("2026-12-25T02:30:00Z"))).toBe("2026-12-24"); // 23:30 em SP
    expect(diaSP(new Date("2026-12-25T03:00:00Z"))).toBe("2026-12-25"); // 00:00 em SP
  });
});

describe("somarDias", () => {
  it("atravessa a virada do ano e o fim de fevereiro", () => {
    expect(somarDias("2026-12-25", 7)).toBe("2027-01-01");
    expect(somarDias("2027-02-25", 7)).toBe("2027-03-04");
  });
});

describe("normalizarDia", () => {
  it("aceita um dia AAAA-MM-DD que existe", () => {
    expect(normalizarDia("2026-12-25")).toBe("2026-12-25");
  });

  it("qualquer outra coisa vira null", () => {
    for (const lixo of [123, null, undefined, "25/12/2026", "2026-02-30", ["2026-12-25"]]) {
      expect(normalizarDia(lixo)).toBeNull();
    }
  });
});

describe("travaDasCartas", () => {
  it("sem bloqueio, nada trava", () => {
    expect(travaDasCartas(undefined, null, "2026-12-20")).toBeNull();
  });

  it("antes da primeira abertura, trava até início + intervalo", () => {
    expect(travaDasCartas(b, null, "2026-12-20")).toEqual({ abreEm: "2026-12-25", dias: 5 });
  });

  it("no dia de abrir, destrava", () => {
    expect(travaDasCartas(b, null, "2026-12-25")).toBeNull();
  });

  it("depois de abrir uma carta, conta a partir dela", () => {
    expect(travaDasCartas(b, "2026-12-25", "2026-12-31")).toEqual({ abreEm: "2027-01-01", dias: 1 });
  });

  it("carta aberta antes do início (teste do Thauã) não adianta nada", () => {
    expect(travaDasCartas(b, "2026-12-10", "2026-12-20")).toEqual({ abreEm: "2026-12-25", dias: 5 });
  });

  it("relógio adiantado e depois voltado: trava até a última + intervalo", () => {
    expect(travaDasCartas(b, "2027-03-01", "2027-01-10")).toEqual({ abreEm: "2027-03-08", dias: 57 });
  });
});

describe("primeiraAbertura", () => {
  it("é o início + intervalo", () => {
    expect(primeiraAbertura(b)).toBe("2026-12-25");
  });
});

describe("linhaDaTrava", () => {
  it("diz a data e quantos dias faltam", () => {
    expect(linhaDaTrava({ abreEm: "2026-12-25", dias: 7 })).toBe(
      "A próxima carta abre em 25 de dezembro (daqui a 7 dias).",
    );
  });

  it("com 1 dia, diz amanhã", () => {
    expect(linhaDaTrava({ abreEm: "2027-01-01", dias: 1 })).toBe("A próxima carta abre amanhã, 1º de janeiro.");
  });
});

describe("avisoDaTrava", () => {
  it("semana: o texto escolhido pelo Thauã", () => {
    expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 5 }, 7)).toEqual({
      titulo: "Ei, curiosa!",
      texto: "A próxima carta só abre em 25 de dezembro. Uma por semana, combinado? 😌",
    });
  });

  it("outro intervalo diz o intervalo certo", () => {
    expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 5 }, 10).texto).toBe(
      "A próxima carta só abre em 25 de dezembro. Uma a cada 10 dias, combinado? 😌",
    );
    expect(avisoDaTrava({ abreEm: "2026-12-25", dias: 1 }, 1).texto).toBe(
      "A próxima carta só abre em 25 de dezembro. Uma por dia, combinado? 😌",
    );
  });
});

describe("diasEntre", () => {
  it("conta dias de calendário, com sinal", () => {
    expect(diasEntre("2026-12-16", "2026-12-30")).toBe(14);
    expect(diasEntre("2026-12-30", "2026-12-16")).toBe(-14);
    expect(diasEntre("2027-02-24", "2027-03-10")).toBe(14);
  });
});
