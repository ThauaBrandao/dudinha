import { deckReducer, estadoInicialDeck } from "@/lib/deck";

describe("deckReducer", () => {
  it("toque vira a carta; outro toque passa para a próxima", () => {
    let s = estadoInicialDeck(3);
    s = deckReducer(s, { tipo: "avancar" });
    expect(s).toMatchObject({ indice: 0, virada: true, fim: false });
    s = deckReducer(s, { tipo: "avancar" });
    expect(s).toMatchObject({ indice: 1, virada: false, fim: false });
  });

  it("chega ao fim depois de descartar a última carta", () => {
    let s = estadoInicialDeck(2);
    for (let i = 0; i < 4; i++) s = deckReducer(s, { tipo: "avancar" });
    expect(s.fim).toBe(true);
    expect(deckReducer(s, { tipo: "avancar" })).toBe(s);
  });

  it("reinicia do zero", () => {
    let s = estadoInicialDeck(2);
    s = deckReducer(s, { tipo: "avancar" });
    expect(deckReducer(s, { tipo: "reiniciar" })).toEqual(estadoInicialDeck(2));
  });

  it("baralho vazio já começa no fim", () => {
    expect(estadoInicialDeck(0).fim).toBe(true);
  });
});
