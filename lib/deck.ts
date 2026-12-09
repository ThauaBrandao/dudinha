export type EstadoDeck = { total: number; indice: number; virada: boolean; fim: boolean };
export type AcaoDeck = { tipo: "avancar" } | { tipo: "reiniciar" };

export const estadoInicialDeck = (total: number): EstadoDeck => ({
  total,
  indice: 0,
  virada: false,
  fim: total === 0,
});

/** Carta fechada → vira; carta virada → descarta e mostra a próxima (ou o fim). */
export function deckReducer(s: EstadoDeck, acao: AcaoDeck): EstadoDeck {
  if (acao.tipo === "reiniciar") return estadoInicialDeck(s.total);
  if (s.fim) return s;
  if (!s.virada) return { ...s, virada: true };
  const proximo = s.indice + 1;
  return proximo >= s.total ? { ...s, virada: false, fim: true } : { ...s, indice: proximo, virada: false };
}
