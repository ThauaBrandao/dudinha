import {
  avisoDoVale,
  introDosVales,
  liberaEm,
  linkDoVale,
  logDosVales,
  porExtenso,
  proximoVale,
  quantosLiberados,
  rotuloDoCarimbo,
  situacao,
  subtituloDosVales,
  textoDoStatus,
} from "@/lib/vales";
import { valesDeTeste } from "../fixtures/vales";

const v = valesDeTeste(); // 3 vales: 16/12, 30/12 e 13/01

describe("calendário", () => {
  it("o vale nº k libera em inicio + 14 × k", () => {
    expect(liberaEm(v, 0)).toBe("2026-12-16");
    expect(liberaEm(v, 2)).toBe("2027-01-13");
  });

  it("conta os liberados, dia a dia, sem passar do total", () => {
    expect(quantosLiberados(v, "2026-12-15")).toBe(0);
    expect(quantosLiberados(v, "2026-12-16")).toBe(1);
    expect(quantosLiberados(v, "2026-12-29")).toBe(1);
    expect(quantosLiberados(v, "2026-12-30")).toBe(2);
    expect(quantosLiberados(v, "2027-06-01")).toBe(3);
  });
});

describe("proximoVale", () => {
  it("é o primeiro da lista que ela ainda não abriu", () => {
    expect(proximoVale(v, [])?.id).toBe("mcdonalds");
    expect(proximoVale(v, ["beijinho"])?.id).toBe("mcdonalds"); // lista reordenada depois de ela abrir
    expect(proximoVale(v, ["mcdonalds", "beijinho", "cinema"])).toBeNull();
  });
});

describe("situacao", () => {
  it("antes do início", () => {
    expect(situacao(v, [], "2026-12-15")).toEqual({ tipo: "antes", abreEm: "2026-12-16", dias: 1 });
  });

  it("vale liberado e ainda fechado", () => {
    expect(situacao(v, [], "2026-12-16")).toEqual({ tipo: "disponivel", quantos: 1 });
  });

  it("esperando o próximo, com o progresso do ciclo", () => {
    expect(situacao(v, ["mcdonalds"], "2026-12-20")).toEqual({
      tipo: "esperando",
      abreEm: "2026-12-30",
      dias: 10,
      progresso: 4 / 14,
    });
  });

  it("os vales se acumulam", () => {
    expect(situacao(v, [], "2027-01-13")).toEqual({ tipo: "disponivel", quantos: 3 });
  });

  it("relógio voltado: nunca negativo, e a espera é pelo vale seguinte aos já abertos", () => {
    expect(situacao(v, ["mcdonalds", "beijinho"], "2026-12-20")).toEqual({
      tipo: "esperando",
      abreEm: "2027-01-13",
      dias: 24,
      progresso: 0,
    });
  });

  it("fim, ignorando ids que não estão na lista", () => {
    expect(situacao(v, ["mcdonalds", "beijinho", "cinema", "sumiu"], "2027-02-01")).toEqual({ tipo: "fim" });
  });
});

describe("textos", () => {
  it("porExtenso até vinte", () => {
    expect(porExtenso(1)).toBe("um");
    expect(porExtenso(3)).toBe("três");
    expect(porExtenso(11)).toBe("onze");
    expect(porExtenso(20)).toBe("vinte");
    expect(porExtenso(21)).toBe("21");
  });

  it("subtítulo e introdução", () => {
    expect(subtituloDosVales(14)).toBe("um de cada vez, de duas em duas semanas");
    expect(subtituloDosVales(10)).toBe("um a cada 10 dias");
    expect(introDosVales(11, 14)).toBe(
      "Escondi onze vales aqui. De duas em duas semanas, libera um. Você escolhe o papelzinho e só descobre o que ganhou na hora de raspar.",
    );
    expect(introDosVales(1, 10)).toBe(
      "Escondi um vale aqui. A cada 10 dias, libera um. Você escolhe o papelzinho e só descobre o que ganhou na hora de raspar.",
    );
  });

  it("aviso do papel trancado", () => {
    expect(avisoDoVale("2026-12-30", 14)).toEqual({
      titulo: "Ei, curiosa!",
      texto: "O próximo vale só libera em 30 de dezembro. Um a cada duas semanas, combinado? 😌",
    });
    expect(avisoDoVale("2027-01-01", 10).texto).toBe(
      "O próximo vale só libera em 1º de janeiro. Um a cada 10 dias, combinado? 😌",
    );
  });

  it("status", () => {
    expect(textoDoStatus({ tipo: "disponivel", quantos: 1 })).toEqual({
      grande: "Tem um vale esperando você",
      pequeno: "escolhe um papelzinho ali em cima",
    });
    expect(textoDoStatus({ tipo: "disponivel", quantos: 3 }).grande).toBe("Tem três vales esperando você");
    expect(textoDoStatus({ tipo: "esperando", abreEm: "2026-12-30", dias: 10, progresso: 0.3 })).toEqual({
      grande: "O próximo vale libera em 10 dias",
      pequeno: "30 de dezembro",
    });
    expect(textoDoStatus({ tipo: "esperando", abreEm: "2026-12-30", dias: 1, progresso: 0.9 }).grande).toBe(
      "O próximo vale libera amanhã",
    );
    expect(textoDoStatus({ tipo: "antes", abreEm: "2026-12-16", dias: 3 })).toEqual({
      grande: "O primeiro vale chega em 16 de dezembro",
      pequeno: "",
    });
    expect(textoDoStatus({ tipo: "fim" })).toEqual({ grande: "Você já abriu todos os vales", pequeno: "(por enquanto)" });
  });

  it("carimbo, WhatsApp e log do build", () => {
    expect(rotuloDoCarimbo("2027-01-12")).toBe("Pedido · 12 jan");
    expect(linkDoVale("5547999999999", v.lista[2]!)).toBe(
      "https://wa.me/5547999999999?text=" + encodeURIComponent("Quero usar meu Vale Cinema 🎬!"),
    );
    const onze = { ...v, lista: Array.from({ length: 11 }, (_, i) => ({ ...v.lista[0]!, id: `v${i}` })) };
    expect(logDosVales(onze)).toBe(
      "Vales: o primeiro libera em 16 de dezembro de 2026; o último, em 5 de maio de 2027.",
    );
  });
});
