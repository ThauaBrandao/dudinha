export type Ponto = { x: number; y: number };

/**
 * n pontos sobre a curva clássica do coração, centrada em (cx, cy).
 * x = 16 sen³t, y = −(13 cos t − 5 cos 2t − 2 cos 3t − cos 4t), multiplicados pela escala.
 */
export function pontosCoracao(n: number, cx: number, cy: number, escala: number): Ponto[] {
  return Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    return { x: cx + x * escala, y: cy + (y - 2.5) * escala };
  });
}
