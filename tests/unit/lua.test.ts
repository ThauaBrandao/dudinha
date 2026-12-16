import { luasCheiasEntre } from "@/lib/lua";

const d = (s: string) => new Date(s);
const inicioNamoro = d("2026-10-18T00:00:00-03:00");

// Luas cheias publicadas, no horário de SP: 26/10/2026 ~01h12, 24/11/2026 ~11h53, 23/12/2026 ~22h28.
describe("luasCheiasEntre", () => {
  it("conta a lua cheia de 26/10/2026 só depois que ela acontece", () => {
    expect(luasCheiasEntre(inicioNamoro, d("2026-10-26T00:15:00-03:00"))).toBe(0);
    expect(luasCheiasEntre(inicioNamoro, d("2026-10-26T02:15:00-03:00"))).toBe(1);
  });

  it("a de 24/11/2026 é a segunda", () => {
    expect(luasCheiasEntre(inicioNamoro, d("2026-11-24T10:55:00-03:00"))).toBe(1);
    expect(luasCheiasEntre(inicioNamoro, d("2026-11-24T12:55:00-03:00"))).toBe(2);
  });

  it("a terceira chega na noite de 23/12/2026", () => {
    expect(luasCheiasEntre(inicioNamoro, d("2026-12-23T22:00:00-03:00"))).toBe(2);
    expect(luasCheiasEntre(inicioNamoro, d("2026-12-23T23:00:00-03:00"))).toBe(3);
  });

  it("2026 teve 13 luas cheias (uma a mais que a média) e 2025 teve 12", () => {
    expect(luasCheiasEntre(d("2026-01-01T00:00:00-03:00"), d("2027-01-01T00:00:00-03:00"))).toBe(13);
    expect(luasCheiasEntre(d("2025-01-01T00:00:00-03:00"), d("2026-01-01T00:00:00-03:00"))).toBe(12);
  });

  it("nunca é negativo", () => {
    expect(luasCheiasEntre(d("2026-12-15T00:00:00-03:00"), inicioNamoro)).toBe(0);
  });
});
