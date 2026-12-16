import { esperarFontes, pontosDaFrase, type PincelAuxiliar } from "@/lib/frase-no-canvas";

/**
 * Pincel de mentira (o jsdom não tem canvas): mede cada letra como meia vez o tamanho da fonte,
 * anota o que foi escrito e com qual fonte, e devolve como tinta o retângulo do último texto
 * escrito (como um canvas de verdade, a margem em volta fica vazia).
 */
function pincelFalso() {
  const escritos: { texto: string; fonte: string }[] = [];
  let tinta = { x0: 0, x1: 0, y0: 0, y1: 0 };
  const pincel: PincelAuxiliar = {
    canvas: { width: 0, height: 0 },
    font: "10px sans-serif",
    fillStyle: "#000",
    textAlign: "start",
    textBaseline: "alphabetic",
    measureText(texto: string) {
      const tam = Number(/([\d.]+)px/.exec(this.font)![1]);
      const largura = texto.length * tam * 0.5;
      return {
        width: largura,
        actualBoundingBoxLeft: 0,
        actualBoundingBoxRight: largura,
        actualBoundingBoxAscent: tam * 0.7,
        actualBoundingBoxDescent: tam * 0.2,
      } as TextMetrics;
    },
    fillText(texto: string, x: number, y: number) {
      escritos.push({ texto, fonte: this.font });
      const tam = Number(/([\d.]+)px/.exec(this.font)![1]);
      tinta = { x0: x, x1: x + texto.length * tam * 0.5, y0: y - tam * 0.7, y1: y + tam * 0.2 };
    },
    getImageData(_x: number, _y: number, w: number, h: number) {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let py = 0; py < h; py++) {
        for (let px = 0; px < w; px++) {
          const dentro = px >= tinta.x0 && px < tinta.x1 && py >= tinta.y0 && py < tinta.y1;
          if (dentro) data[(py * w + px) * 4 + 3] = 255;
        }
      }
      return { data, width: w, height: h } as ImageData;
    },
  };
  return { pincel, escritos };
}

const FONTES = { caligrafia: "GV", italico: "FI" };
const CELULAR = { largura: 390, topo: 59, base: 442 };
const COMPUTADOR = { largura: 1440, topo: 64, base: 330 };
const FRASE = "Dudinha, eu te amo demais!";

function dentroDaFaixa(
  pts: { x: number; y: number }[],
  area: { largura: number; topo: number; base: number },
  util: number,
) {
  const margem = (area.largura * (1 - util)) / 2;
  for (const p of pts) {
    expect(p.x).toBeGreaterThanOrEqual(margem - 3);
    expect(p.x).toBeLessThanOrEqual(area.largura - margem + 3);
    expect(p.y).toBeGreaterThanOrEqual(area.topo - 3);
    expect(p.y).toBeLessThanOrEqual(area.base + 3);
  }
}

describe("pontosDaFrase", () => {
  it("celular: 3 linhas, dentro de 86% da largura e entre topo e base", () => {
    const pts = pontosDaFrase(pincelFalso().pincel, FRASE, CELULAR, FONTES);
    expect(new Set(pts.map((p) => p.linha))).toEqual(new Set([0, 1, 2]));
    dentroDaFaixa(pts, CELULAR, 0.86);
    expect(pts.length).toBeLessThanOrEqual(950);
  });

  it("computador: 2 linhas e no máximo 1700 estrelas", () => {
    const pts = pontosDaFrase(pincelFalso().pincel, FRASE, COMPUTADOR, FONTES);
    expect(new Set(pts.map((p) => p.linha))).toEqual(new Set([0, 1]));
    dentroDaFaixa(pts, COMPUTADOR, 0.78);
    expect(pts.length).toBeLessThanOrEqual(1700);
  });

  it("caligrafia só na primeira linha", () => {
    const { pincel, escritos } = pincelFalso();
    pontosDaFrase(pincel, FRASE, CELULAR, FONTES);
    const dudinha = escritos.filter((e) => e.texto === "Dudinha,");
    const resto = escritos.filter((e) => e.texto !== "Dudinha,");
    expect(dudinha.length).toBeGreaterThan(0);
    expect(resto.length).toBeGreaterThan(0);
    for (const e of dudinha) expect(e.fonte).toMatch(/^400 [\d.]+px GV$/);
    for (const e of resto) expect(e.fonte).toMatch(/^italic 300 [\d.]+px FI$/);
  });

  it("frase longa sem vírgula também cabe", () => {
    const pts = pontosDaFrase(
      pincelFalso().pincel,
      "Eu te amo mais do que todas as estrelas do céu",
      CELULAR,
      FONTES,
    );
    expect(pts.length).toBeGreaterThan(0);
    dentroDaFaixa(pts, CELULAR, 0.86);
  });

  it("faixa sem altura → nenhuma estrela", () => {
    expect(
      pontosDaFrase(pincelFalso().pincel, FRASE, { largura: 390, topo: 100, base: 90 }, FONTES),
    ).toEqual([]);
  });

  it("frase vazia → nenhuma estrela", () => {
    expect(pontosDaFrase(pincelFalso().pincel, "", CELULAR, FONTES)).toEqual([]);
  });
});

describe("esperarFontes", () => {
  const LISTAS = {
    caligrafia: "'Great Vibes', 'Great Vibes Fallback'",
    italico: "'Fraunces Italico', 'Fraunces Italico Fallback'",
  };

  /** Como o navegador: a carga falha inteira se uma família da lista não existe no aparelho. */
  function conjuntoSemReservas() {
    const carregadas: string[] = [];
    const conjunto = {
      load(fonte: string) {
        if (fonte.includes("Fallback")) return Promise.reject(new Error("NetworkError"));
        carregadas.push(fonte);
        return Promise.resolve([] as FontFace[]);
      },
    };
    return { conjunto, carregadas };
  }

  it("carrega a caligrafia e o itálico mesmo sem as fontes reserva no aparelho", async () => {
    const { conjunto, carregadas } = conjuntoSemReservas();
    await esperarFontes(conjunto, LISTAS, "Dudinha, eu te amo demais!");
    expect(carregadas).toEqual(["400 48px 'Great Vibes'", "italic 300 48px 'Fraunces Italico'"]);
  });

  it("não trava quando uma fonte falha", async () => {
    const conjunto = { load: () => Promise.reject(new Error("offline")) };
    await expect(esperarFontes(conjunto, LISTAS, "oi")).resolves.toBeUndefined();
  });

  it("sem document.fonts (navegador antigo), segue em frente", async () => {
    await expect(esperarFontes(undefined, LISTAS, "oi")).resolves.toBeUndefined();
  });
});
