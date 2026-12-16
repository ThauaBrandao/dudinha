import {
  PALETA_LOMBADAS,
  linkWhatsApp,
  livrosDaEstante,
  marcarTexto,
  normalizarLidos,
  slug,
  textosDeExemplo,
} from "@/lib/estante";
import type { Estante } from "@/content/schema";

function estante(parcial: Partial<Estante> = {}): Estante {
  return {
    titulo: "Capítulo de Natal",
    subtitulo: "as próximas páginas são suas",
    vazios: { quantidade: 2, legenda: "os próximos, a gente escolhe junto" },
    cartao: { frase: "Esse presente tem mais uma parte." },
    grupos: [
      {
        nome: "box",
        estojo: true,
        arte: "trono-de-vidro",
        dedicatoria: "EXEMPLO: do grupo",
        livros: [
          { titulo: "A", capaDura: false, carta: "carta A", lombada: { espessura: 20 } },
          { titulo: "B", capaDura: false, dedicatoria: "minha", carta: "EXEMPLO: carta B", lombada: { espessura: 30 } },
          { titulo: "C", capaDura: false, carta: "carta C", lombada: {} },
        ],
      },
      {
        nome: "Quarta Asa",
        estojo: false,
        dedicatoria: "da QA",
        livros: [{ titulo: "Quarta Asa", edicao: "edição especial", capaDura: true, carta: "carta QA", lombada: { cor: "#151016", espessura: 40 } }],
      },
    ],
    ...parcial,
  };
}

describe("slug", () => {
  it("tira acentos, espaços nas pontas e usa hífens", () => {
    expect(slug("A Lâmina da Assassina")).toBe("a-lamina-da-assassina");
    expect(slug("Coroa da Meia-Noite")).toBe("coroa-da-meia-noite");
    expect(slug("  Império de Tempestades ")).toBe("imperio-de-tempestades");
  });
});

describe("marcarTexto", () => {
  it("reconhece e tira o prefixo EXEMPLO:", () => {
    expect(marcarTexto("EXEMPLO: Oi")).toEqual({ texto: "Oi", exemplo: true });
    expect(marcarTexto("Oi")).toEqual({ texto: "Oi", exemplo: false });
  });
});

describe("livrosDaEstante", () => {
  it("achata os grupos na ordem do conteúdo, com posição no grupo", () => {
    const livros = livrosDaEstante(estante());
    expect(livros.map((l) => l.id)).toEqual(["a", "b", "c", "quarta-asa"]);
    expect(livros[1]).toMatchObject({ posicao: 2, totalNoGrupo: 3, estojo: true, grupo: "box" });
    expect(livros[3]).toMatchObject({ posicao: 1, totalNoGrupo: 1, estojo: false, capaDura: true, edicao: "edição especial" });
  });

  it("herda a dedicatória do grupo e respeita a própria do livro", () => {
    const [a, b, c, qa] = livrosDaEstante(estante());
    expect(a!.dedicatoria).toEqual({ texto: "do grupo", exemplo: true });
    expect(b!.dedicatoria).toEqual({ texto: "minha", exemplo: false });
    expect(c!.dedicatoria).toEqual({ texto: "do grupo", exemplo: true });
    expect(qa!.dedicatoria).toEqual({ texto: "da QA", exemplo: false });
    expect(b!.carta).toEqual({ texto: "carta B", exemplo: true });
  });

  it("usa cor da paleta e espessura 30 quando a lombada não diz", () => {
    const livros = livrosDaEstante(estante());
    expect(livros[2]!.cor).toBe(PALETA_LOMBADAS[2 % PALETA_LOMBADAS.length]);
    expect(livros[2]!.espessura).toBe(30);
    expect(livros[3]!.cor).toBe("#151016");
  });

  it("leva a arte do grupo e o deslocamento de cada lombada dentro dele", () => {
    const livros = livrosDaEstante(estante());
    expect(livros.map((l) => l.arte)).toEqual(["trono-de-vidro", "trono-de-vidro", "trono-de-vidro", undefined]);
    expect(livros.map((l) => l.deslocamento)).toEqual([0, 20, 50, 0]);
    expect(livros.map((l) => l.larguraDoGrupo)).toEqual([80, 80, 80, 40]);
  });
});

describe("textosDeExemplo", () => {
  it("lista onde ainda há texto de exemplo", () => {
    expect(textosDeExemplo(estante())).toEqual(['dedicatória do grupo "box"', 'carta de "B"']);
  });
});

describe("linkWhatsApp", () => {
  it("monta o link com a mensagem codificada", () => {
    expect(linkWhatsApp("5573998139123", "Coroa da Meia-Noite")).toBe(
      "https://wa.me/5573998139123?text=" + encodeURIComponent("Terminei *Coroa da Meia-Noite*! Abri a carta 💌"),
    );
  });
});

describe("normalizarLidos", () => {
  const ids = ["a", "b", "c"];
  it("mantém só ids conhecidos, sem repetir, na ordem da estante", () => {
    expect(normalizarLidos(["c", "x", "c", 3, "a"], ids)).toEqual(["a", "c"]);
  });
  it("ignora valores que não são lista", () => {
    expect(normalizarLidos("lixo", ids)).toEqual([]);
    expect(normalizarLidos(null, ids)).toEqual([]);
    expect(normalizarLidos({ a: true }, ids)).toEqual([]);
  });
});
