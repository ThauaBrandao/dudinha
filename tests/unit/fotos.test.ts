import { chaveFoto, resolverFoto, type Manifesto } from "@/lib/fotos";

const manifesto: Manifesto = {
  capa: { src: "/fotos/capa.webp", width: 1920, height: 1280, blurDataURL: "data:image/webp;base64,AA" },
  "primeiro-beijo": { src: "/fotos/primeiro-beijo.webp", width: 1280, height: 1920, blurDataURL: "data:x" },
};

describe("chaveFoto", () => {
  it("ignora pasta, extensão e caixa", () => {
    expect(chaveFoto("/fotos/Capa.JPG")).toBe("capa");
    expect(chaveFoto("capa.webp")).toBe("capa");
    expect(chaveFoto("fotos-originais/capa.heic")).toBe("capa");
  });

  it("troca espaços e acentos para casar com o nome gerado", () => {
    expect(chaveFoto("/fotos/Primeiro Beijo.jpeg")).toBe("primeiro-beijo");
    expect(chaveFoto("Ação de Graças.png")).toBe("acao-de-gracas");
  });
});

describe("resolverFoto", () => {
  it("acha a versão otimizada pelo nome original", () => {
    expect(resolverFoto("/fotos/capa.jpg", manifesto)?.src).toBe("/fotos/capa.webp");
  });

  it("devolve null quando a foto não existe", () => {
    expect(resolverFoto("/fotos/nao-existe.jpg", manifesto)).toBeNull();
  });

  it("devolve null sem caminho ou com manifesto vazio", () => {
    expect(resolverFoto(undefined, manifesto)).toBeNull();
    expect(resolverFoto("/fotos/capa.jpg", {})).toBeNull();
  });
});
