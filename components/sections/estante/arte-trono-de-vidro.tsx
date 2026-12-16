import { useMemo } from "react";
import { aleatorio } from "@/lib/aleatorio";

/**
 * Arte do box Trono de Vidro, desenhada a partir da foto do box de verdade (sem copiar a imagem):
 * fundo azul-noite com linhas de vidro, um escudo de metal no meio cercado de fogo e
 * "SARAH J. MAAS / TRONO de VIDRO" atravessando as lombadas.
 *
 * Desenhada uma vez num <g> (ArteTronoDeVidro); cada lombada mostra a sua fatia com <use>
 * (FatiaTronoDeVidro), então a imagem fica contínua de um livro para o outro.
 */

type Ponto = readonly [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;
const polar = (cx: number, cy: number, r: number, a: number): Ponto => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
const pt = ([x, y]: Ponto) => `${r1(x)} ${r1(y)}`;

/** Malha de triângulos com pontos deslocados: lembra vidro estilhaçado. */
function linhasDeVidro(w: number, h: number): string {
  const cols = 4;
  const linhas = 5;
  const p: Ponto[][] = [];
  for (let l = 0; l <= linhas; l++) {
    const fila: Ponto[] = [];
    for (let c = 0; c <= cols; c++) {
      const borda = c === 0 || c === cols;
      const jx = borda ? 0 : (aleatorio(l * 31 + c * 7 + 1) - 0.5) * 0.8;
      const jy = l === 0 || l === linhas ? 0 : (aleatorio(l * 17 + c * 13 + 5) - 0.5) * 0.8;
      fila.push([((c + jx) / cols) * w, ((l + jy) / linhas) * h]);
    }
    p.push(fila);
  }
  const seg: string[] = [];
  for (let l = 0; l <= linhas; l++) {
    for (let c = 0; c <= cols; c++) {
      const a = p[l]![c]!;
      if (c < cols && l > 0 && l < linhas) seg.push(`M${pt(a)}L${pt(p[l]![c + 1]!)}`);
      if (l < linhas && c > 0 && c < cols) seg.push(`M${pt(a)}L${pt(p[l + 1]![c]!)}`);
      if (c < cols && l < linhas) {
        const diag = aleatorio(l * 101 + c * 37) < 0.5;
        seg.push(diag ? `M${pt(a)}L${pt(p[l + 1]![c + 1]!)}` : `M${pt(p[l]![c + 1]!)}L${pt(p[l + 1]![c]!)}`);
      }
    }
  }
  return seg.join("");
}

/** Línguas de fogo em volta do escudo, mais longas em cima e nos lados (como na foto). */
function chamas(cx: number, cy: number, raio: number, semente: number, min: number, max: number, n: number): string[] {
  const lista: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + (aleatorio(semente + i * 3) - 0.5) * 0.25;
    // sin(a) < 0 é a metade de cima.
    const forca = 0.55 + 0.45 * Math.max(0, -Math.sin(a)) + 0.25 * Math.abs(Math.cos(a));
    const L = min + (max - min) * forca * (0.6 + 0.4 * aleatorio(semente + i * 7));
    const d = 0.16 + aleatorio(semente + i * 11) * 0.08;
    const giro = (aleatorio(semente + i * 13) - 0.5) * 0.35;
    const base = raio * 0.9;
    const b1 = polar(cx, cy, base, a - d);
    const b2 = polar(cx, cy, base, a + d);
    const ponta = polar(cx, cy, raio * L, a + giro);
    const c1 = polar(cx, cy, raio * (0.9 + (L - 0.9) * 0.55), a - d * 0.1 + giro * 0.3);
    const c2 = polar(cx, cy, raio * (0.9 + (L - 0.9) * 0.45), a + d * 1.3 + giro * 0.6);
    lista.push(`M${pt(b1)}Q${pt(c1)} ${pt(ponta)}Q${pt(c2)} ${pt(b2)}Z`);
  }
  return lista;
}

export function ArteTronoDeVidro({ id, largura, altura }: { id: string; largura: number; altura: number }) {
  const w = largura;
  const h = altura;
  const cx = w / 2;
  const cy = h * 0.45;
  const R = w * 0.28;

  const desenho = useMemo(() => {
    const brasas = Array.from({ length: 26 }, (_, i) => {
      const a = aleatorio(i * 5 + 2) * Math.PI * 2;
      const d = R * (1.15 + aleatorio(i * 9 + 4) * 0.9);
      const [x, y] = polar(cx, cy + R * 0.25, d, a);
      return { x: r1(x), y: r1(Math.min(h - 4, y)), r: r1(0.35 + aleatorio(i * 3 + 8) * 0.8), o: r1(0.45 + aleatorio(i * 4 + 1) * 0.5) };
    });
    const rebites = Array.from({ length: 20 }, (_, i) => polar(cx, cy, R * 0.935, (i / 20) * Math.PI * 2));
    return {
      vidro: linhasDeVidro(w, h),
      fogoFora: chamas(cx, cy, R, 11, 1.14, 1.62, 24),
      fogoDentro: chamas(cx, cy, R, 47, 1.05, 1.3, 20),
      brasas,
      rebites,
    };
  }, [w, h, cx, cy, R]);

  const display = { fontFamily: "var(--font-display)" };

  return (
    <svg aria-hidden width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <defs>
        <linearGradient id={`${id}-noite`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c1222" />
          <stop offset="0.55" stopColor="#111a30" />
          <stop offset="1" stopColor="#080b16" />
        </linearGradient>
        <radialGradient id={`${id}-brilho`} cx={cx} cy={cy} r={R * 1.9} gradientUnits="userSpaceOnUse">
          <stop offset="0.45" stopColor="#ff8a2a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff8a2a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-fogo-fora`} cx={cx} cy={cy} r={R * 1.62} gradientUnits="userSpaceOnUse">
          <stop offset="0.48" stopColor="#ffd166" />
          <stop offset="0.62" stopColor="#ff9a2e" />
          <stop offset="0.8" stopColor="#e5531a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#8c1c0a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-fogo-dentro`} cx={cx} cy={cy} r={R * 1.3} gradientUnits="userSpaceOnUse">
          <stop offset="0.62" stopColor="#fff1b8" />
          <stop offset="0.8" stopColor="#ffc14a" />
          <stop offset="1" stopColor="#ff7a1f" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-metal`} cx={cx - R * 0.25} cy={cy - R * 0.3} r={R * 1.25} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#5f656e" />
          <stop offset="0.6" stopColor="#3a3f47" />
          <stop offset="1" stopColor="#202328" />
        </radialGradient>
        <linearGradient id={`${id}-prata`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7eedb" />
          <stop offset="1" stopColor="#c2b598" />
        </linearGradient>
        <pattern id={`${id}-arabesco`} width="9" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 4.5C2.2 0 6.8 0 9 4.5M0 4.5C2.2 9 6.8 9 9 4.5" fill="none" stroke="#6d737c" strokeWidth="0.45" />
        </pattern>
        <clipPath id={`${id}-escudo`}>
          <circle cx={cx} cy={cy} r={R * 0.9} />
        </clipPath>

        <g id={id}>
          <rect width={w} height={h} fill={`url(#${id}-noite)`} />
          <path d={desenho.vidro} fill="none" stroke="#9cc6ee" strokeWidth="0.5" strokeOpacity="0.7" />
          <circle cx={cx} cy={cy} r={R * 1.9} fill={`url(#${id}-brilho)`} />
          {desenho.fogoFora.map((d, i) => (
            <path key={`f${i}`} d={d} fill={`url(#${id}-fogo-fora)`} />
          ))}
          {desenho.fogoDentro.map((d, i) => (
            <path key={`d${i}`} d={d} fill={`url(#${id}-fogo-dentro)`} />
          ))}
          {desenho.brasas.map((b, i) => (
            <circle key={`b${i}`} cx={b.x} cy={b.y} r={b.r} fill="#ffb347" opacity={b.o} />
          ))}

          {/* Escudo */}
          <circle cx={cx} cy={cy} r={R} fill={`url(#${id}-metal)`} />
          <circle cx={cx} cy={cy} r={R * 0.9} fill={`url(#${id}-arabesco)`} opacity="0.55" clipPath={`url(#${id}-escudo)`} />
          <circle cx={cx} cy={cy} r={R * 0.975} fill="none" stroke="#9aa0a8" strokeWidth={R * 0.05} />
          <circle cx={cx} cy={cy} r={R * 0.9} fill="none" stroke="#16181c" strokeWidth="0.8" />
          {desenho.rebites.map(([x, y], i) => (
            <circle key={`r${i}`} cx={r1(x)} cy={r1(y)} r={R * 0.024} fill="#cfd4da" stroke="#26292e" strokeWidth="0.3" />
          ))}
          <ellipse cx={cx} cy={cy - R * 0.55} rx={R * 0.6} ry={R * 0.22} fill="#fff" opacity="0.05" />

          {/* Título */}
          <text x={cx} y={r1(cy - R * 0.5)} textAnchor="middle" fontSize={r1(R * 0.1)} letterSpacing={r1(R * 0.02)} fill="#e8dcc2" style={display}>
            SARAH J. MAAS
          </text>
          <text x={cx} y={r1(cy - R * 0.02)} textAnchor="middle" fontSize={r1(R * 0.36)} letterSpacing="1" fill={`url(#${id}-prata)`} style={display}>
            TRONO
          </text>
          <text x={cx + 1} y={r1(cy + R * 0.17)} textAnchor="middle" fontSize={r1(R * 0.18)} fill="#efe4cc" style={{ fontFamily: "var(--font-hand)" }}>
            de
          </text>
          <text x={cx} y={r1(cy + R * 0.47)} textAnchor="middle" fontSize={r1(R * 0.36)} letterSpacing="1" fill={`url(#${id}-prata)`} style={display}>
            VIDRO
          </text>
        </g>
      </defs>
    </svg>
  );
}

/** A fatia da arte que aparece numa lombada (x = deslocamento da lombada no box). */
export function FatiaTronoDeVidro({ id, x, largura, altura }: { id: string; x: number; largura: number; altura: number }) {
  return (
    <svg
      aria-hidden
      viewBox={`${x} 0 ${largura} ${altura}`}
      preserveAspectRatio="none"
      className="absolute inset-0 size-full"
    >
      <use href={`#${id}`} />
    </svg>
  );
}
