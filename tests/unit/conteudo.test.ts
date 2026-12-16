import { carregarConteudo, ErroConteudo } from "@/content/carregar";
import exemplo from "@/content/conteudo.json";
import { valesDeTeste } from "../fixtures/vales";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- os testes mexem no JSON livremente
const clonar = () => structuredClone(exemplo) as Record<string, any>;

function erroDe(raw: unknown): ErroConteudo {
  try {
    carregarConteudo(raw);
  } catch (e) {
    if (e instanceof ErroConteudo) return e;
    throw e;
  }
  throw new Error("deveria ter lançado ErroConteudo");
}

describe("carregarConteudo", () => {
  it("aceita o conteudo.json de exemplo", () => {
    const c = carregarConteudo(exemplo);
    expect(c.casal.ela.length).toBeGreaterThan(0);
    expect(c.motivos.length).toBeGreaterThan(0);
  });

  it("aponta o campo que falta com caminho e mensagem clara", () => {
    const raw = clonar();
    delete raw.casal.ela;
    const erro = erroDe(raw);
    expect(erro.problemas).toContainEqual(expect.stringContaining("casal.ela"));
    expect(erro.message).toContain("casal.ela: campo obrigatório");
  });

  it("rejeita resposta correta do quiz fora das opções", () => {
    const raw = clonar();
    raw.quiz = [{ pergunta: "?", opcoes: ["A", "B"], correta: 2 }];
    expect(erroDe(raw).message).toContain("quiz.0.correta");
  });

  it("rejeita inicioNamoro inválido", () => {
    const raw = clonar();
    raw.casal.inicioNamoro = "12/03/2023";
    expect(erroDe(raw).message).toContain("casal.inicioNamoro");
  });

  it("exige hash SHA-256 quando a senha está ativa", () => {
    const raw = clonar();
    raw.senha = { ativa: true, pergunta: "?", respostaHash: "123" };
    expect(erroDe(raw).message).toContain("senha.respostaHash");
  });

  it("aceita memória da galeria sem foto (vira bilhete)", () => {
    const raw = clonar();
    raw.galeria = [
      { legenda: "Nosso primeiro beijo", data: "2026-10-18" },
      { texto: "Aquele domingo." },
    ];
    const g = carregarConteudo(raw).galeria;
    expect(g[0]!.legenda).toBe("Nosso primeiro beijo");
    expect(g[0]!.foto).toBeUndefined();
    expect(g[1]).toMatchObject({ texto: "Aquele domingo.", legenda: "" });
  });

  it("rejeita memória da galeria sem foto e sem nada escrito", () => {
    const raw = clonar();
    raw.galeria = [{ data: "2026-10-18" }];
    expect(erroDe(raw).message).toContain("galeria.0");
    expect(erroDe(raw).message).toContain("bilhete");
  });

  it("aceita senha desativada sem hash", () => {
    const raw = clonar();
    raw.senha = { ativa: false };
    expect(carregarConteudo(raw).senha.ativa).toBe(false);
  });

  it("normaliza motivos em texto ou objeto (carta picante)", () => {
    const raw = clonar();
    raw.motivos = [
      "Amo seu abraço.",
      { texto: "Amo quando você me arranha.", picante: true },
      { texto: "Oi." },
    ];
    expect(carregarConteudo(raw).motivos).toEqual([
      { texto: "Amo seu abraço.", picante: false },
      { texto: "Amo quando você me arranha.", picante: true },
      { texto: "Oi.", picante: false },
    ]);
  });

  it("normaliza sonhos em texto ou objeto", () => {
    const raw = clonar();
    raw.sonhos = ["Ver a aurora boreal", { texto: "Morar juntos", realizado: true }];
    expect(carregarConteudo(raw).sonhos).toEqual([
      { texto: "Ver a aurora boreal", realizado: false },
      { texto: "Morar juntos", realizado: true },
    ]);
  });

  it("normaliza a carta em texto ou objeto", () => {
    const raw = clonar();
    raw.carta = "Oi, amor.\n\nTe amo.";
    expect(carregarConteudo(raw).carta).toEqual({ texto: "Oi, amor.\n\nTe amo." });
  });

  it("usa listas vazias quando a seção opcional não existe", () => {
    const raw = clonar();
    delete raw.lugares;
    const c = carregarConteudo(raw);
    expect(c.lugares).toEqual([]);
  });

  it("aceita marco pendente sem data ou só com o ano", () => {
    const raw = clonar();
    raw.linhaDoTempo = [
      { pendente: true, titulo: "Casamento", texto: "Um dia." },
      { pendente: true, data: "2027", titulo: "Pedido", texto: "Em breve." },
    ];
    const [semData, comAno] = carregarConteudo(raw).linhaDoTempo;
    expect(semData!.pendente).toBe(true);
    expect(semData!.data).toBeUndefined();
    expect(comAno).toMatchObject({ pendente: true, data: "2027" });
  });

  it("marco sem 'pendente' continua exigindo data, e pendente é false por padrão", () => {
    const raw = clonar();
    raw.linhaDoTempo = [{ titulo: "X", texto: "Y" }];
    expect(erroDe(raw).message).toContain("linhaDoTempo.0.data");

    raw.linhaDoTempo = [{ data: "2023-03-12", titulo: "X", texto: "Y" }];
    expect(carregarConteudo(raw).linhaDoTempo[0]!.pendente).toBe(false);
  });

  it("aceita previsão em texto livre (quando) num marco pendente", () => {
    const raw = clonar();
    raw.linhaDoTempo = [
      {
        pendente: true,
        quando: "fim de dezembro ou começo de janeiro",
        titulo: "Conhecer minha mãe",
        texto: "Em breve.",
      },
    ];
    expect(carregarConteudo(raw).linhaDoTempo[0]).toMatchObject({
      pendente: true,
      quando: "fim de dezembro ou começo de janeiro",
    });
  });

  it("rejeita quando vazio", () => {
    const raw = clonar();
    raw.linhaDoTempo = [{ pendente: true, quando: "  ", titulo: "X", texto: "Y" }];
    expect(erroDe(raw).message).toContain("linhaDoTempo.0.quando");
  });

  it("rejeita data de marco em formato errado", () => {
    const raw = clonar();
    raw.linhaDoTempo = [{ pendente: true, data: "27", titulo: "X", texto: "Y" }];
    expect(erroDe(raw).message).toContain("linhaDoTempo.0.data");
  });

  it("valida coordenadas e formato de whatsapp", () => {
    const raw = clonar();
    raw.lugares = [{ nome: "X", lat: 123, lng: 0, memoria: "..." }];
    raw.casal.whatsapp = "+55 (11) 9999";
    const msg = erroDe(raw).message;
    expect(msg).toContain("lugares.0.lat");
    expect(msg).toContain("casal.whatsapp");
  });

  it("aceita a frase do céu e apara espaços", () => {
    const raw = clonar();
    raw.extras.fraseNoCeu = "  Dudinha, eu te amo demais! ";
    expect(carregarConteudo(raw).extras.fraseNoCeu).toBe("Dudinha, eu te amo demais!");
  });

  it("rejeita frase do céu vazia", () => {
    const raw = clonar();
    raw.extras.fraseNoCeu = "   ";
    expect(erroDe(raw).message).toContain("extras.fraseNoCeu");
  });

  it("frase do céu é opcional", () => {
    const raw = clonar();
    delete raw.extras.fraseNoCeu;
    expect(carregarConteudo(raw).extras.fraseNoCeu).toBeUndefined();
  });
});

describe("estante", () => {
  const comEstante = () => {
    const raw = clonar();
    raw.estante = { grupos: [{ nome: "box", dedicatoria: "D", livros: [{ titulo: "A", carta: "C" }] }] };
    return raw;
  };

  it("aplica os padrões", () => {
    const e = carregarConteudo(comEstante()).estante!;
    expect(e.titulo).toBe("Capítulo de Natal");
    expect(e.subtitulo).toBe("as próximas páginas são suas");
    expect(e.vazios).toEqual({ quantidade: 2, legenda: "os próximos, a gente escolhe junto" });
    expect(e.cartao.frase).toBe("Esse presente tem mais uma parte.");
    expect(e.grupos[0]!.estojo).toBe(false);
    expect(e.grupos[0]!.arte).toBeUndefined();
    expect(e.grupos[0]!.livros[0]!.capaDura).toBe(false);
    expect(e.grupos[0]!.livros[0]!.lombada).toEqual({});
  });

  it("exige carta em cada livro", () => {
    const raw = comEstante();
    delete raw.estante.grupos[0].livros[0].carta;
    expect(erroDe(raw).message).toContain("estante.grupos.0.livros.0.carta: campo obrigatório");
  });

  it("exige dedicatória no livro ou no grupo", () => {
    const raw = comEstante();
    delete raw.estante.grupos[0].dedicatoria;
    const msg = erroDe(raw).message;
    expect(msg).toContain("estante.grupos.0.livros.0.dedicatoria");
    expect(msg).toContain("escreva uma dedicatória no livro ou no grupo");
  });

  it("aceita a dedicatória só no livro", () => {
    const raw = comEstante();
    delete raw.estante.grupos[0].dedicatoria;
    raw.estante.grupos[0].livros[0].dedicatoria = "Minha";
    expect(carregarConteudo(raw).estante!.grupos[0]!.livros[0]!.dedicatoria).toBe("Minha");
  });

  it("rejeita títulos repetidos", () => {
    const raw = comEstante();
    raw.estante.grupos[0].livros = [
      { titulo: "Trono de Vidro", carta: "C" },
      { titulo: "trono de vidro", carta: "C" },
    ];
    expect(erroDe(raw).message).toContain("título repetido");
  });

  it("rejeita cor de lombada inválida", () => {
    const raw = comEstante();
    raw.estante.grupos[0].livros[0].lombada = { cor: "azul" };
    expect(erroDe(raw).message).toContain("use uma cor como #2c5a68");
  });

  it("aceita a arte das lombadas e rejeita arte desconhecida", () => {
    const raw = comEstante();
    raw.estante.grupos[0].arte = "trono-de-vidro";
    expect(carregarConteudo(raw).estante!.grupos[0]!.arte).toBe("trono-de-vidro");
    raw.estante.grupos[0].arte = "harry-potter";
    expect(erroDe(raw).message).toContain("estante.grupos.0.arte");
  });

  it("bloqueio é opcional", () => {
    expect(carregarConteudo(comEstante()).estante!.bloqueio).toBeUndefined();
  });

  it("bloqueio usa 7 dias por padrão", () => {
    const raw = comEstante();
    raw.estante.bloqueio = { inicio: "2026-12-18" };
    expect(carregarConteudo(raw).estante!.bloqueio).toEqual({ inicio: "2026-12-18", intervaloDias: 7 });
  });

  it("rejeita início do bloqueio fora do formato", () => {
    const raw = comEstante();
    raw.estante.bloqueio = { inicio: "18/12/2026" };
    const msg = erroDe(raw).message;
    expect(msg).toContain("estante.bloqueio.inicio");
    expect(msg).toContain("use o formato AAAA-MM-DD");
  });

  it("rejeita intervalo do bloqueio fora de 1 a 60", () => {
    for (const intervaloDias of [0, 61]) {
      const raw = comEstante();
      raw.estante.bloqueio = { inicio: "2026-12-18", intervaloDias };
      expect(erroDe(raw).message).toContain("intervaloDias entre 1 e 60");
    }
  });

  it("o conteudo.json tranca as cartas a partir de 18/12", () => {
    expect(carregarConteudo(exemplo).estante!.bloqueio).toEqual({ inicio: "2026-12-18", intervaloDias: 7 });
  });

  it("o conteudo.json traz o box e a Quarta Asa", () => {
    const e = carregarConteudo(exemplo).estante!;
    expect(e.grupos.map((g) => g.livros.length)).toEqual([8, 1]);
    expect(e.grupos.map((g) => g.arte)).toEqual(["trono-de-vidro", "quarta-asa"]);
  });
});

describe("vales", () => {
  const comVales = (vales: unknown) => {
    const raw = clonar();
    raw.vales = vales;
    return raw;
  };
  const umVale = (id: string) => ({ id, emoji: "🎁", titulo: "A", descricao: "d" });

  it("o conteudo.json tem os 11 vales, a partir de 16/12, a cada 14 dias", () => {
    const v = carregarConteudo(exemplo).vales!;
    expect(v.inicio).toBe("2026-12-16");
    expect(v.intervaloDias).toBe(14);
    expect(v.lista.map((x) => x.id)).toEqual([
      "mcdonalds",
      "beijinho",
      "cinema",
      "maquiagem",
      "voce-tem-razao",
      "vinho",
      "cafe-colonial",
      "livro",
      "jantinha",
      "coringa",
      "surpresa",
    ]);
    expect(v.lista[0]).toEqual(valesDeTeste().lista[0]);
    expect(v.lista.filter((x) => x.repete).map((x) => x.id)).toEqual(["beijinho"]);
  });

  it("intervaloDias padrão é 14 e repete padrão é false", () => {
    const v = carregarConteudo(comVales({ inicio: "2026-12-16", lista: [umVale("a")] })).vales!;
    expect(v.intervaloDias).toBe(14);
    expect(v.lista[0]!.repete).toBe(false);
  });

  it("recusa id repetido", () => {
    const msg = erroDe(comVales({ inicio: "2026-12-16", lista: [umVale("a"), umVale("a")] })).message;
    expect(msg).toContain("vales.lista.1.id");
    expect(msg).toContain('id repetido: "a"');
  });

  it("recusa id fora do formato", () => {
    const msg = erroDe(comVales({ inicio: "2026-12-16", lista: [umVale("Vale A")] })).message;
    expect(msg).toContain("vales.lista.0.id");
    expect(msg).toContain("use só letras minúsculas, números e hífens");
  });

  it("recusa intervalo e início inválidos", () => {
    for (const intervaloDias of [0, 61]) {
      const raw = comVales({ inicio: "2026-12-16", intervaloDias, lista: [umVale("a")] });
      expect(erroDe(raw).message).toContain("intervaloDias entre 1 e 60");
    }
    const msg = erroDe(comVales({ inicio: "16/12/2026", lista: [umVale("a")] })).message;
    expect(msg).toContain("vales.inicio");
    expect(msg).toContain("use o formato AAAA-MM-DD");
  });

  it("sem o bloco, vales é undefined", () => {
    const raw = clonar();
    delete raw.vales;
    expect(carregarConteudo(raw).vales).toBeUndefined();
  });
});
