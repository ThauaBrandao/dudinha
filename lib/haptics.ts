/** Vibração curta quando o aparelho suporta (Android). Nunca lança erro. */
export function vibrar(padrao: number | number[] = 10): void {
  try {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(padrao);
  } catch {
    /* sem vibração, sem problema */
  }
}
