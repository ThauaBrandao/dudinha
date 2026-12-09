// @vitest-environment node
import { existeEmPublic } from "@/content/arquivos";

describe("existeEmPublic", () => {
  it("acha arquivos que estão em public/", () => {
    expect(existeEmPublic("/audio/.gitkeep")).toBe(true);
    expect(existeEmPublic("audio/.gitkeep")).toBe(true);
  });

  it("diz que não existe quando o arquivo ainda não foi colocado", () => {
    expect(existeEmPublic("/audio/nao-existe.mp3")).toBe(false);
  });

  it("não sai de public/ (nem com ../)", () => {
    expect(existeEmPublic("../package.json")).toBe(false);
    expect(existeEmPublic("/../package.json")).toBe(false);
  });

  it("pasta não conta como arquivo", () => {
    expect(existeEmPublic("/audio")).toBe(false);
  });
});
