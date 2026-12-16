/**
 * Manchas de cor desfocadas que derivam devagar ao fundo.
 * Gradientes radiais (não filter: blur) para custar pouco no celular.
 */
export function Blobs() {
  return (
    <div
      aria-hidden
      className="motion-off-hidden some-no-portao pointer-events-none print:hidden fixed inset-0 -z-10 overflow-hidden"
      style={{ opacity: "var(--blob-opacity)" }}
    >
      <div
        className="absolute -left-[20vw] -top-[10vh] size-[70vmax] will-change-transform motion-safe:animate-drift-a"
        style={{ background: "radial-gradient(closest-side, #e0607e55, transparent)" }}
      />
      <div
        className="absolute -right-[25vw] top-[30vh] size-[65vmax] will-change-transform motion-safe:animate-drift-b"
        style={{ background: "radial-gradient(closest-side, #d4a65744, transparent)" }}
      />
      <div
        className="absolute -bottom-[25vh] left-[10vw] size-[60vmax] will-change-transform motion-safe:animate-drift-c"
        style={{ background: "radial-gradient(closest-side, #f9d5dd99, transparent)" }}
      />
    </div>
  );
}
