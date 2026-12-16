import { espalharSobreTinta, ligarVizinhas, pontosCoracao, quebrarFrase } from "@/lib/estrelas";

describe("pontosCoracao", () => {
  it("gera n pontos finitos", () => {
    const pts = pontosCoracao(60, 100, 100, 5);
    expect(pts).toHaveLength(60);
    for (const p of pts) {
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.y)).toBe(true);
    }
  });

  it("é simétrico em torno do eixo vertical do centro", () => {
    const cx = 200;
    const pts = pontosCoracao(40, cx, 150, 4);
    for (let i = 1; i < 20; i++) {
      const a = pts[i]!;
      const b = pts[40 - i]!;
      expect(a.x - cx).toBeCloseTo(-(b.x - cx), 6);
      expect(a.y).toBeCloseTo(b.y, 6);
    }
  });

  it("cabe na caixa de 16 × 17 unidades vezes a escala", () => {
    const pts = pontosCoracao(100, 0, 0, 10);
    for (const p of pts) {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(160 + 1e-9);
      expect(Math.abs(p.y)).toBeLessThanOrEqual(170);
    }
  });

  it("n = 0 devolve lista vazia", () => {
    expect(pontosCoracao(0, 0, 0, 1)).toEqual([]);
  });
});

describe("quebrarFrase", () => {
  it("celular: nome em caligrafia e o resto em duas linhas equilibradas", () => {
    expect(quebrarFrase("Dudinha, eu te amo demais!", true)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "eu te amo", caligrafia: false, escala: 0.56 },
      { texto: "demais!", caligrafia: false, escala: 0.56 },
    ]);
  });

  it("computador: o resto numa linha só", () => {
    expect(quebrarFrase("Dudinha, eu te amo demais!", false)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "eu te amo demais!", caligrafia: false, escala: 0.5 },
    ]);
  });

  it("sem vírgula: tudo em itálico, equilibrado no celular", () => {
    expect(quebrarFrase("Te amo demais", true)).toEqual([
      { texto: "Te amo", caligrafia: false, escala: 1 },
      { texto: "demais", caligrafia: false, escala: 1 },
    ]);
    expect(quebrarFrase("Te amo demais", false)).toEqual([
      { texto: "Te amo demais", caligrafia: false, escala: 1 },
    ]);
  });

  it("só o nome", () => {
    expect(quebrarFrase("Dudinha,", true)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
    ]);
  });

  it("junta espaços repetidos e ignora frase vazia", () => {
    expect(quebrarFrase("  Dudinha,   te   amo ", false)).toEqual([
      { texto: "Dudinha,", caligrafia: true, escala: 1 },
      { texto: "te amo", caligrafia: false, escala: 0.5 },
    ]);
    expect(quebrarFrase("   ", true)).toEqual([]);
  });
});

/** Gerador com semente (mulberry32): o mesmo número dá sempre a mesma sequência. */
function semente(n: number): () => number {
  let a = n >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Imagem RGBA largura × altura; `tinta(x, y)` diz o alfa de cada pixel. */
function imagem(
  largura: number,
  altura: number,
  alfa: (x: number, y: number) => number,
): Uint8ClampedArray {
  const d = new Uint8ClampedArray(largura * altura * 4);
  for (let y = 0; y < altura; y++)
    for (let x = 0; x < largura; x++) d[(y * largura + x) * 4 + 3] = alfa(x, y);
  return d;
}

describe("espalharSobreTinta", () => {
  const metade = imagem(40, 40, (x) => (x < 20 ? 255 : 0)); // tinta só onde x < 20

  it("sem tinta, sem pontos (alfa até 120 não conta)", () => {
    expect(
      espalharSobreTinta(
        imagem(10, 10, () => 0),
        10,
        10,
        2,
        semente(1),
      ),
    ).toEqual([]);
    expect(
      espalharSobreTinta(
        imagem(10, 10, () => 120),
        10,
        10,
        2,
        semente(1),
      ),
    ).toEqual([]);
  });

  it("respeita a distância mínima e só cai na tinta", () => {
    const pts = espalharSobreTinta(metade, 40, 40, 4, semente(3));
    expect(pts.length).toBeGreaterThan(0);
    for (const p of pts) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThan(21);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThan(41);
    }
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        expect(Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y)).toBeGreaterThanOrEqual(4);
      }
    }
  });

  it("cobre a tinta toda", () => {
    const pts = espalharSobreTinta(metade, 40, 40, 4, semente(5));
    for (let y = 0; y < 40; y++) {
      for (let x = 0; x < 20; x++) {
        const perto = Math.min(...pts.map((p) => Math.hypot(p.x - (x + 0.5), p.y - (y + 0.5))));
        expect(perto).toBeLessThanOrEqual(4 + 1.5);
      }
    }
  });

  it("mesma semente, mesmos pontos", () => {
    expect(espalharSobreTinta(metade, 40, 40, 4, semente(7))).toEqual(
      espalharSobreTinta(metade, 40, 40, 4, semente(7)),
    );
  });
});

describe("ligarVizinhas", () => {
  it("liga em sequência e não pula vizinha distante", () => {
    const p = [0, 3, 6].map((x) => ({ x, y: 0, linha: 0, distMin: 2 })); // limite 2,1 × 2 = 4,2
    expect(ligarVizinhas(p)).toEqual([
      [0, 1],
      [1, 2],
    ]);
  });

  it("não liga estrelas de linhas diferentes", () => {
    expect(
      ligarVizinhas([
        { x: 0, y: 0, linha: 0, distMin: 2 },
        { x: 1, y: 0, linha: 1, distMin: 2 },
      ]),
    ).toEqual([]);
  });

  it("cada estrela puxa no máximo as 2 vizinhas mais próximas", () => {
    // a estrela 0 tem 4 vizinhas dentro do limite; as 2 mais próximas são a 1 e a 2.
    // As outras (3 e 4) só se ligam a 0 se 0 estiver entre as 2 mais próximas delas.
    const p = [
      { x: 0, y: 0, linha: 0, distMin: 1 },
      { x: 1, y: 0, linha: 0, distMin: 1 },
      { x: -1.1, y: 0, linha: 0, distMin: 1 },
      { x: 0, y: 1.2, linha: 0, distMin: 1 },
      { x: 0, y: -1.3, linha: 0, distMin: 1 },
    ];
    // Distâncias (limite 2,1): 0–1 1 · 0–2 1,1 · 0–3 1,2 · 0–4 1,3 · 1–3 1,56 · 1–4 1,64 ·
    // 2–3 1,63 · 2–4 1,70 · 1–2 2,1 (fora) · 3–4 2,5 (fora).
    // 2–4 está dentro do limite, mas é só a 3ª mais próxima de 2 e de 4: não liga.
    expect(ligarVizinhas(p)).toEqual([
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [0, 3],
      [0, 4],
      [1, 4],
    ]);
  });

  it("sem arestas repetidas, sempre [menor, maior]", () => {
    const grade = [];
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 3; x++) grade.push({ x, y, linha: 0, distMin: 1 });
    const arestas = ligarVizinhas(grade);
    const chaves = arestas.map(([i, j]) => `${i}-${j}`);
    expect(new Set(chaves).size).toBe(chaves.length);
    for (const [i, j] of arestas) expect(i).toBeLessThan(j);
  });
});
