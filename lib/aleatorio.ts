/** Número pseudoaleatório determinístico em [0, 1) (mulberry32). */
export function aleatorio(semente: number): number {
  let t = (semente + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Inclinação da polaroid i, em graus: |θ| entre 1,5 e 6, sinal alternado com variação. */
export function rotacaoPolaroid(i: number): number {
  const magnitude = 1.5 + aleatorio(i * 7 + 3) * 4.5;
  const sinal = aleatorio(i * 13 + 11) < 0.5 ? -1 : 1;
  return Math.round(sinal * magnitude * 10) / 10;
}
