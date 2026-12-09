import { createHash } from "node:crypto";
import { conferirResposta, normalizarResposta, sha256Hex } from "@/lib/hash";

const nodeSha = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

describe("sha256Hex", () => {
  it("bate com os vetores conhecidos", () => {
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  });

  it("bate com o crypto do Node para textos longos e com acento", () => {
    for (const s of ["12032023", "ação ❤️ coração", "a".repeat(1000)]) {
      expect(sha256Hex(s)).toBe(nodeSha(s));
    }
  });
});

describe("normalizarResposta", () => {
  it("tira espaços, barras, pontos e traços", () => {
    expect(normalizarResposta(" 12/03/2023 ")).toBe("12032023");
    expect(normalizarResposta("12.03-2023")).toBe("12032023");
  });

  it("ignora maiúsculas e acentos", () => {
    expect(normalizarResposta("Ação")).toBe("acao");
    expect(normalizarResposta("Parque  Ibirapuera")).toBe("parqueibirapuera");
  });
});

describe("conferirResposta", () => {
  const hash = sha256Hex("12032023");

  it("aceita a resposta em formatos equivalentes", () => {
    expect(conferirResposta("12/03/2023", hash)).toBe(true);
    expect(conferirResposta(" 12032023", hash.toUpperCase())).toBe(true);
  });

  it("recusa resposta errada ou vazia", () => {
    expect(conferirResposta("13032023", hash)).toBe(false);
    expect(conferirResposta("", hash)).toBe(false);
  });
});
