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

export type LinhaDaFrase = { texto: string; caligrafia: boolean; escala: number };

/** Quebra entre palavras no ponto em que as duas metades ficam com tamanhos mais parecidos. */
function emDuasLinhas(texto: string): string[] {
  const palavras = texto.split(" ");
  if (palavras.length < 2) return [texto];
  let melhor = 1;
  let menorDiferenca = Infinity;
  for (let k = 1; k < palavras.length; k++) {
    const diferenca = Math.abs(
      palavras.slice(0, k).join(" ").length - palavras.slice(k).join(" ").length,
    );
    if (diferenca < menorDiferenca) {
      menorDiferenca = diferenca;
      melhor = k;
    }
  }
  return [palavras.slice(0, melhor).join(" "), palavras.slice(melhor).join(" ")];
}

/**
 * Divide a frase do céu em linhas. O trecho até a primeira vírgula (o nome) vai em caligrafia,
 * grande; o resto vai menor — em duas linhas no celular (`estreito`), numa só no computador.
 * Sem vírgula, a frase inteira vai em itálico.
 */
export function quebrarFrase(frase: string, estreito: boolean): LinhaDaFrase[] {
  const limpa = frase.replace(/\s+/g, " ").trim();
  if (!limpa) return [];
  const virgula = limpa.indexOf(",");
  if (virgula < 0) {
    return (estreito ? emDuasLinhas(limpa) : [limpa]).map((texto) => ({
      texto,
      caligrafia: false,
      escala: 1,
    }));
  }
  const cabeca = limpa.slice(0, virgula + 1).trim();
  const resto = limpa.slice(virgula + 1).trim();
  const escala = estreito ? 0.56 : 0.5;
  const linhasDoResto = resto ? (estreito ? emDuasLinhas(resto) : [resto]) : [];
  return [
    { texto: cabeca, caligrafia: true, escala: 1 },
    ...linhasDoResto.map((texto) => ({ texto, caligrafia: false, escala })),
  ];
}

/**
 * Espalha pontos sobre a tinta de uma imagem RGBA (alfa > 120), sem dois pontos a menos de
 * `distMin` um do outro: visita os pixels de tinta em ordem aleatória e aceita cada um que não
 * esbarre num já aceito. Coordenadas locais, em pixels.
 */
export function espalharSobreTinta(
  rgba: ArrayLike<number>,
  largura: number,
  altura: number,
  distMin: number,
  aleatorio: () => number = Math.random,
): Ponto[] {
  const tinta: number[] = [];
  for (let y = 0; y < altura; y++) {
    for (let x = 0; x < largura; x++)
      if ((rgba[(y * largura + x) * 4 + 3] ?? 0) > 120) tinta.push(x, y);
  }
  const n = tinta.length / 2;
  const ordem = new Uint32Array(n);
  for (let i = 0; i < n; i++) ordem[i] = i;
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    const tmp = ordem[i]!;
    ordem[i] = ordem[j]!;
    ordem[j] = tmp;
  }

  const celula = distMin / Math.SQRT2;
  const colunas = Math.ceil(largura / celula) + 1;
  const linhas = Math.ceil(altura / celula) + 1;
  const grade = new Int32Array(colunas * linhas).fill(-1);
  const pontos: Ponto[] = [];
  const dist2 = distMin * distMin;
  for (const k of ordem) {
    const x = tinta[2 * k]! + aleatorio();
    const y = tinta[2 * k + 1]! + aleatorio();
    const gx = Math.floor(x / celula);
    const gy = Math.floor(y / celula);
    let livre = true;
    for (let yy = Math.max(0, gy - 2); livre && yy <= Math.min(linhas - 1, gy + 2); yy++) {
      for (let xx = Math.max(0, gx - 2); xx <= Math.min(colunas - 1, gx + 2); xx++) {
        const q = grade[yy * colunas + xx]!;
        if (q >= 0 && (pontos[q]!.x - x) ** 2 + (pontos[q]!.y - y) ** 2 < dist2) {
          livre = false;
          break;
        }
      }
    }
    if (!livre) continue;
    grade[gy * colunas + gx] = pontos.length;
    pontos.push({ x, y });
  }
  return pontos;
}

/**
 * Linhas de constelação: cada estrela se liga às `vizinhas` mais próximas da mesma linha da
 * frase, desde que a menos de 2,1 × a sua `distMin`. Sem repetição; cada par como [menor, maior].
 */
export function ligarVizinhas(
  pontos: readonly { x: number; y: number; linha: number; distMin: number }[],
  vizinhas = 2,
): [number, number][] {
  const arestas: [number, number][] = [];
  const vistas = new Set<string>();
  pontos.forEach((a, i) => {
    const limite = (a.distMin * 2.1) ** 2;
    const perto: [number, number][] = [];
    pontos.forEach((b, j) => {
      if (j === i || b.linha !== a.linha) return;
      const d2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
      if (d2 < limite) perto.push([d2, j]);
    });
    perto.sort((p, q) => p[0] - q[0]);
    for (const [, j] of perto.slice(0, vizinhas)) {
      const par: [number, number] = i < j ? [i, j] : [j, i];
      const chave = `${par[0]}-${par[1]}`;
      if (vistas.has(chave)) continue;
      vistas.add(chave);
      arestas.push(par);
    }
  });
  return arestas;
}
