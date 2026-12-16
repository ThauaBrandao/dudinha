import { carregarConteudo } from "@/content/carregar";
import { secoesAtivas } from "@/content/secoes";
import exemplo from "@/content/conteudo.json";

const base = () => carregarConteudo(structuredClone(exemplo));

describe("secoesAtivas", () => {
  it("lista as seções na ordem da rolagem, capa primeiro e fim por último", () => {
    const ids = secoesAtivas(base());
    expect(ids[0]).toBe("capa");
    expect(ids.at(-1)).toBe("fim");
    expect(ids.indexOf("historia")).toBeLessThan(ids.indexOf("carta"));
  });

  it("omite seções com lista vazia", () => {
    const c = base();
    c.motivos = [];
    c.vales!.lista = [];
    const ids = secoesAtivas(c);
    expect(ids).not.toContain("motivos");
    expect(ids).not.toContain("vales");
  });

  it("não lista seções que a página ainda não mostra", () => {
    const ids: string[] = secoesAtivas(base());
    for (const fantasma of ["lugares", "quiz", "sonhos", "cupons"]) expect(ids).not.toContain(fantasma);
  });

  it("inclui os vales logo depois da estante e omite sem o bloco", () => {
    const c = base();
    const ids = secoesAtivas(c);
    expect(ids.indexOf("vales")).toBe(ids.indexOf("estante") + 1);
    c.vales = undefined;
    expect(secoesAtivas(c)).not.toContain("vales");
  });

  it("omite o pedido quando a flag está desligada e inclui quando ligada", () => {
    const c = base();
    c.pedido.ativo = false;
    expect(secoesAtivas(c)).not.toContain("pedido");
    c.pedido.ativo = true;
    expect(secoesAtivas(c)).toContain("pedido");
  });

  it("inclui a estante logo depois da carta e omite sem o bloco", () => {
    const c = base();
    const ids = secoesAtivas(c);
    expect(ids).toContain("estante");
    expect(ids.indexOf("estante")).toBe(ids.indexOf("carta") + 1);
    c.estante = undefined;
    expect(secoesAtivas(c)).not.toContain("estante");
  });
});
