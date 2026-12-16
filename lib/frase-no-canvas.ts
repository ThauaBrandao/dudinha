import { espalharSobreTinta, quebrarFrase, type LinhaDaFrase } from "@/lib/estrelas";

/** Listas de `font-family` do CSS (as do `next/font`) para a caligrafia e para o itálico. */
export type FontesDaFrase = { caligrafia: string; italico: string };

/** Onde a frase pode ficar, em pixels da seção: entre `topo` e `base`, centralizada na `largura`. */
export type AreaDaFrase = { largura: number; topo: number; base: number };

export type PontoDaFrase = { x: number; y: number; linha: number; distMin: number };

/** O pedaço do contexto 2D que o cálculo usa (dá para testar com um pincel de mentira). */
export type PincelAuxiliar = Pick<
  CanvasRenderingContext2D,
  "font" | "fillStyle" | "textAlign" | "textBaseline" | "measureText" | "fillText" | "getImageData"
> & { canvas: { width: number; height: number } };

type Caixa = { l: number; r: number; a: number; d: number };

const VAO = 0.2; // entre as caixas de tinta, em fração do tamanho da linha de baixo
const MARGEM = 3; // em volta da tinta, na tela auxiliar
const DENSIDADE = { caligrafia: 0.058, italico: 0.07 }; // distância mínima ÷ tamanho da letra

const fonteDaLinha = (linha: LinhaDaFrase, tam: number, fontes: FontesDaFrase) =>
  linha.caligrafia ? `400 ${tam}px ${fontes.caligrafia}` : `italic 300 ${tam}px ${fontes.italico}`;

/** A primeira família da lista: a fonte de verdade, sem as reservas que vêm depois. */
const principal = (lista: string) => lista.split(",")[0]!.trim();

/**
 * Espera as duas fontes da frase. Pede só a família principal de cada lista: o navegador recusa
 * a carga inteira se uma família citada não existe no aparelho, e as reservas do `next/font`
 * (Arial, Times New Roman) não existem no Android. Nunca falha: sem as fontes, segue em frente.
 */
export async function esperarFontes(
  conjunto: Pick<FontFaceSet, "load"> | undefined,
  fontes: FontesDaFrase,
  frase: string,
): Promise<void> {
  if (!conjunto) return;
  const carregar = (fonte: string) => conjunto.load(fonte, frase).catch(() => []);
  await Promise.all([
    carregar(`400 48px ${principal(fontes.caligrafia)}`),
    carregar(`italic 300 48px ${principal(fontes.italico)}`),
  ]);
}

function caixa(pincel: PincelAuxiliar, texto: string, fonte: string): Caixa {
  pincel.font = fonte;
  const m = pincel.measureText(texto);
  return {
    l: m.actualBoundingBoxLeft,
    r: m.actualBoundingBoxRight,
    a: m.actualBoundingBoxAscent,
    d: m.actualBoundingBoxDescent,
  };
}

/** Escreve uma linha na tela auxiliar e espalha estrelas sobre a tinta (coordenadas da linha). */
function amostrarLinha(
  pincel: PincelAuxiliar,
  texto: string,
  fonte: string,
  c: Caixa,
  distMin: number,
) {
  const w = Math.ceil(c.l + c.r) + MARGEM * 2;
  const h = Math.ceil(c.a + c.d) + MARGEM * 2;
  pincel.canvas.width = w; // redimensionar zera o estado do contexto: a fonte vem depois
  pincel.canvas.height = h;
  pincel.font = fonte;
  pincel.fillStyle = "#fff";
  pincel.textAlign = "left";
  pincel.textBaseline = "alphabetic";
  pincel.fillText(texto, MARGEM + c.l, MARGEM + c.a);
  return espalharSobreTinta(pincel.getImageData(0, 0, w, h).data, w, h, distMin);
}

function montar(
  pincel: PincelAuxiliar,
  linhas: LinhaDaFrase[],
  area: AreaDaFrase,
  fontes: FontesDaFrase,
  fator: number,
): PontoDaFrase[] {
  const estreito = area.largura < 640;
  const larguraUtil = area.largura * (estreito ? 0.86 : 0.78);
  const alturaUtil = area.base - area.topo;
  const medir = (s: number) =>
    linhas.map((l) => caixa(pincel, l.texto, fonteDaLinha(l, s * l.escala, fontes)));
  const alturaDoBloco = (caixas: Caixa[], s: number) =>
    caixas.reduce((soma, c, i) => soma + c.a + c.d + (i ? VAO * s * linhas[i]!.escala : 0), 0);

  // A Fraunces muda de proporção conforme o tamanho (tamanho óptico): medir no próprio tamanho.
  let s = 100;
  for (let volta = 0; volta < 6; volta++) {
    const caixas = medir(s);
    const larguraMax = Math.max(...caixas.map((c) => c.l + c.r));
    const novo = Math.min(
      s * (larguraUtil / larguraMax),
      s * (alturaUtil / alturaDoBloco(caixas, s)),
      estreito ? 100 : 170,
    );
    const parar = Math.abs(novo - s) < 0.3;
    s = novo;
    if (parar) break;
  }

  const caixas = medir(s);
  let y = area.topo + (alturaUtil - alturaDoBloco(caixas, s)) / 2;
  const pontos: PontoDaFrase[] = [];
  linhas.forEach((linha, i) => {
    const c = caixas[i]!;
    const tam = s * linha.escala;
    if (i) y += VAO * tam;
    const densidade = linha.caligrafia ? DENSIDADE.caligrafia : DENSIDADE.italico;
    const distMin = Math.max(2.4, Math.min(estreito ? 4.2 : 5, tam * densidade)) * fator;
    const esquerda = area.largura / 2 - (c.l + c.r) / 2;
    for (const p of amostrarLinha(
      pincel,
      linha.texto,
      fonteDaLinha(linha, tam, fontes),
      c,
      distMin,
    )) {
      pontos.push({ x: esquerda - MARGEM + p.x, y: y - MARGEM + p.y, linha: i, distMin });
    }
    y += c.a + c.d;
  });
  return pontos;
}

/**
 * Onde cada estrela da frase pousa: escreve a frase (já quebrada em linhas) numa tela auxiliar,
 * do maior tamanho que cabe na área, e espalha estrelas sobre a tinta das letras. Com estrelas
 * demais para o aparelho, afasta umas das outras até caber no teto (950 no celular, 1700 no
 * computador). Precisa das fontes já carregadas.
 */
export function pontosDaFrase(
  pincel: PincelAuxiliar,
  frase: string,
  area: AreaDaFrase,
  fontes: FontesDaFrase,
): PontoDaFrase[] {
  const estreito = area.largura < 640;
  const linhas = quebrarFrase(frase, estreito);
  if (linhas.length === 0 || area.base - area.topo < 1) return [];
  const teto = estreito ? 950 : 1700;
  let fator = 1;
  let pontos = montar(pincel, linhas, area, fontes, fator);
  for (let k = 0; k < 5 && pontos.length > teto; k++) {
    fator *= Math.sqrt(pontos.length / teto) * 1.03;
    pontos = montar(pincel, linhas, area, fontes, fator);
  }
  return pontos;
}
