import type Lenis from "lenis";

let lenis: Lenis | null = null;

export function registrarLenis(instancia: Lenis | null): void {
  lenis = instancia;
}

export function prefereMenosMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Rola até um id de seção (sem #) ou posição em px. Usa Lenis quando ativo. */
export function rolarPara(alvo: string | number): void {
  if (typeof window === "undefined") return;
  const elemento = typeof alvo === "string" ? document.getElementById(alvo) : null;
  if (typeof alvo === "string" && !elemento) return;

  if (lenis) {
    lenis.scrollTo(elemento ?? (alvo as number), { duration: 1.4 });
    return;
  }
  const comportamento: ScrollBehavior = prefereMenosMovimento() ? "auto" : "smooth";
  if (elemento) elemento.scrollIntoView({ behavior: comportamento, block: "start" });
  else window.scrollTo({ top: alvo as number, behavior: comportamento });
}

/** Trava/destrava a rolagem da página (ex.: enquanto o presente está fechado). */
export function travarRolagem(travar: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.style.overflow = travar ? "hidden" : "";
  if (lenis) {
    if (travar) lenis.stop();
    else lenis.start();
  }
}
