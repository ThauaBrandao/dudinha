const RUIDO =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.16 0 0 0 0 0.1 0 0 0 0 0.13 0 0 0 1 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/**
 * Grão de papel por cima de tudo. Puramente decorativo.
 * Some enquanto o portão está aberto: uma camada fixa de tela inteira por cima de
 * animações obriga o compositor a redesenhar a tela toda a cada quadro.
 */
export function GrainOverlay() {
  return (
    <div
      aria-hidden
      className="some-no-portao pointer-events-none fixed inset-0 z-[60] print:hidden"
      style={{ backgroundImage: RUIDO, opacity: "var(--grain-opacity)" }}
    />
  );
}
