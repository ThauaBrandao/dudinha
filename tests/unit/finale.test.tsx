import { render, screen } from "@testing-library/react";
import { Finale } from "@/components/sections/finale";

/** O jsdom não tem matchMedia: diz que o aparelho não pede menos movimento. */
function semMovimentoReduzido(): void {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: false,
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));
}

const props = { frase: "Essa é só a primeira página.", apelido: "meu bem", ele: "Thauã" };
const FRASE_NO_CEU = "Dudinha, eu te amo demais!";

beforeEach(semMovimentoReduzido);

describe("Finale", () => {
  it("com frase no céu: o leitor de tela lê a frase e o canvas fica escondido", () => {
    const { container } = render(
      <Finale
        {...props}
        ceu={{ frase: FRASE_NO_CEU, fontes: { caligrafia: "GV", italico: "FI" } }}
      />,
    );
    expect(screen.getByText(FRASE_NO_CEU)).toBeInTheDocument();
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });

  it("sem frase no céu: só o coração de hoje (nenhuma frase extra)", () => {
    render(<Finale {...props} />);
    expect(screen.queryByText(FRASE_NO_CEU)).toBeNull();
    expect(screen.getByText("Te amo, meu bem.")).toBeInTheDocument();
  });
});
