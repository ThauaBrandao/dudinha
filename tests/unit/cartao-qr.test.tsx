import { fireEvent, render, screen } from "@testing-library/react";
import { CartaoQr } from "@/components/cartao/cartao-qr";

describe("CartaoQr", () => {
  it("avisa que a origem do jsdom (localhost) ainda não é o site publicado", async () => {
    render(<CartaoQr ela="Maria Eduarda" frase="Esse presente tem mais uma parte." />);
    expect(
      await screen.findByText("Isso ainda não é o site publicado. Publique antes de imprimir."),
    ).toBeInTheDocument();
  });

  it("mostra para quem é o cartão e a frase", async () => {
    render(<CartaoQr ela="Maria Eduarda" frase="Esse presente tem mais uma parte." />);
    expect((await screen.findAllByText("Para Maria Eduarda")).length).toBeGreaterThan(0);
    expect(screen.getAllByText("Esse presente tem mais uma parte.").length).toBeGreaterThan(0);
  });

  it("imprime pelo botão", async () => {
    const imprimir = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<CartaoQr ela="Maria Eduarda" frase="Esse presente tem mais uma parte." />);
    fireEvent.click(await screen.findByRole("button", { name: "Imprimir" }));
    expect(imprimir).toHaveBeenCalledTimes(1);
    imprimir.mockRestore();
  });
});
