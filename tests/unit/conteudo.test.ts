import { carregarConteudo, ErroConteudo } from "@/content/carregar";
import exemplo from "@/content/conteudo.json";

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

  it("aceita senha desativada sem hash", () => {
    const raw = clonar();
    raw.senha = { ativa: false };
    expect(carregarConteudo(raw).senha.ativa).toBe(false);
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
    delete raw.cupons;
    const c = carregarConteudo(raw);
    expect(c.lugares).toEqual([]);
    expect(c.cupons).toEqual([]);
  });

  it("valida coordenadas e formato de whatsapp", () => {
    const raw = clonar();
    raw.lugares = [{ nome: "X", lat: 123, lng: 0, memoria: "..." }];
    raw.casal.whatsapp = "+55 (11) 9999";
    const msg = erroDe(raw).message;
    expect(msg).toContain("lugares.0.lat");
    expect(msg).toContain("casal.whatsapp");
  });
});
