import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { CapituloNatal } from "@/components/sections/estante/capitulo-natal";
import { livrosDeTeste, movimentoReduzido } from "../fixtures/estante";

function renderizar() {
  return render(
    <CapituloNatal
      numero={5}
      titulo="Capítulo de Natal"
      subtitulo="as próximas páginas são suas"
      livros={livrosDeTeste()}
      vazios={{ quantidade: 2, legenda: "os próximos, a gente escolhe junto" }}
      ele="Thauã"
      whatsapp="5573998139123"
    />,
  );
}

const dialogoAberto = () => document.querySelector<HTMLDialogElement>("dialog[open]");

describe("CapituloNatal: estante", () => {
  beforeEach(() => {
    localStorage.clear();
    movimentoReduzido(true);
  });

  it("mostra uma lombada por livro", () => {
    renderizar();
    expect(screen.getAllByRole("button", { name: /Tirar da estante$/ })).toHaveLength(9);
    expect(screen.getByRole("button", { name: "Coroa da Meia-Noite. Tirar da estante" })).toBeInTheDocument();
  });

  it("marca na lombada o livro já lido", () => {
    localStorage.setItem("nh:estante:lidos", '["coroa-da-meia-noite"]');
    renderizar();
    expect(screen.getByRole("button", { name: "Coroa da Meia-Noite, lido. Tirar da estante" })).toBeInTheDocument();
  });

  it("tira o livro da estante e abre na dedicatória", () => {
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Coroa da Meia-Noite. Tirar da estante" }));
    const d = dialogoAberto();
    expect(d).not.toBeNull();
    const dialogo = within(d!);
    expect(dialogo.getByRole("heading", { name: "Coroa da Meia-Noite" })).toBeInTheDocument();
    expect(dialogo.getByText("box Trono de Vidro · livro 3 de 8")).toBeInTheDocument();
    expect(dialogo.getByText("Dedicatória do box.")).toBeInTheDocument();
    expect(dialogo.queryByText(/EXEMPLO:/)).toBeNull();
    expect(dialogo.getByText("texto de exemplo")).toBeInTheDocument();
    expect(dialogo.getByText("Esperando por você. A carta dele ainda está lacrada.")).toBeInTheDocument();
    expect(dialogo.getByText("Thauã")).toBeInTheDocument();
  });

  it("mostra a edição no livro que está sozinho no grupo, sem selo de exemplo", () => {
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Quarta Asa. Tirar da estante" }));
    const dialogo = within(dialogoAberto()!);
    expect(dialogo.getByText("Quarta Asa · edição especial")).toBeInTheDocument();
    expect(dialogo.getByText("Dedicatória da Quarta Asa.")).toBeInTheDocument();
    expect(dialogo.queryByText("texto de exemplo")).toBeNull();
  });

  it("mostra o livro lido como lido no livro aberto", () => {
    localStorage.setItem("nh:estante:lidos", '["coroa-da-meia-noite"]');
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Coroa da Meia-Noite, lido. Tirar da estante" }));
    expect(within(dialogoAberto()!).getByText("✓ Lido. A carta dele já foi aberta.")).toBeInTheDocument();
  });

  it("devolve a lombada à estante quando o livro fecha", () => {
    renderizar();
    const lombada = screen.getByRole("button", { name: "Trono de Vidro. Tirar da estante" });
    fireEvent.click(lombada);
    expect(lombada).toHaveAttribute("data-puxado");
    act(() => dialogoAberto()!.close());
    expect(dialogoAberto()).toBeNull();
    expect(lombada).not.toHaveAttribute("data-puxado");
  });

  it("fecha o livro com um toque fora dele", () => {
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Trono de Vidro. Tirar da estante" }));
    const d = dialogoAberto()!;
    fireEvent.click(d);
    expect(dialogoAberto()).toBeNull();
  });

  it("mostra os espaços vazios com a legenda", () => {
    const { container } = renderizar();
    expect(screen.getByText("os próximos, a gente escolhe junto")).toBeInTheDocument();
    expect(container.querySelectorAll("[data-vazio]")).toHaveLength(2);
  });
});
