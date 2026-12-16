import { fireEvent, render, screen, within } from "@testing-library/react";
import { CapituloVales } from "@/components/sections/vales/capitulo-vales";
import { introDosVales, linkDoVale } from "@/lib/vales";
import { valesDeTeste } from "../fixtures/vales";
import { movimentoReduzido } from "../fixtures/estante";
import { explosaoDeCoracoes } from "@/lib/confete";

vi.mock("@/lib/confete", () => ({ explosaoDeCoracoes: vi.fn(() => Promise.resolve()) }));

const ABERTOS = "nh:vales:abertos";
const USADOS = "nh:vales:usados";

function renderizar({ whatsapp = "5547999999999" }: { whatsapp?: string | null } = {}) {
  return render(<CapituloVales numero={6} vales={valesDeTeste()} whatsapp={whatsapp ?? undefined} />);
}

const hoje = (dia: string) => vi.setSystemTime(new Date(`${dia}T10:00:00-03:00`));
const dialogoAberto = () => {
  const d = document.querySelector<HTMLDialogElement>("dialog[open]");
  expect(d).not.toBeNull();
  return within(d!);
};
const papeisLivres = () => screen.queryAllByRole("button", { name: "Tirar este vale" });
const carteira = () => within(screen.getByRole("list", { name: "Na sua carteira" }));

function tirarERevelar() {
  fireEvent.click(papeisLivres()[0]!);
  fireEvent.click(dialogoAberto().getByRole("button", { name: "Revelar de uma vez" }));
}

describe("CapituloVales", () => {
  beforeEach(() => {
    localStorage.clear();
    movimentoReduzido(true);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.mocked(explosaoDeCoracoes).mockClear();
  });
  afterEach(() => vi.useRealTimers());

  it("mostra o cabeçalho e um papel por vale fechado", () => {
    hoje("2026-12-16");
    renderizar();
    expect(screen.getByRole("heading", { level: 2, name: "Vales" })).toBeInTheDocument();
    expect(screen.getByText("Capítulo VI")).toBeInTheDocument();
    expect(screen.getByText(introDosVales(3, 14))).toBeInTheDocument();
    expect(papeisLivres()).toHaveLength(3);
    expect(screen.getByText("Tem um vale esperando você")).toBeInTheDocument();
  });

  it("revelar de uma vez abre o primeiro vale e guarda na carteira", () => {
    hoje("2026-12-16");
    renderizar();
    fireEvent.click(papeisLivres()[0]!);
    const dialogo = dialogoAberto();
    expect(dialogo.queryByRole("heading", { name: "McDonald's" })).toBeNull();
    fireEvent.click(dialogo.getByRole("button", { name: "Revelar de uma vez" }));
    expect(dialogo.getByRole("heading", { name: "McDonald's" })).toBeInTheDocument();
    expect(dialogo.getByText("Vale McDonald's! 🍟")).toBeInTheDocument();
    expect(localStorage.getItem(ABERTOS)).toBe('["mcdonalds"]');

    fireEvent.click(dialogo.getByRole("button", { name: "Guardar na carteira" }));
    expect(document.querySelector("dialog[open]")).toBeNull();
    expect(carteira().getByRole("heading", { name: "McDonald's" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Trancado até 30 de dezembro" })).toHaveLength(2);
    expect(screen.getByText("O próximo vale libera em 14 dias")).toBeInTheDocument();
    expect(screen.getByText("30 de dezembro")).toBeInTheDocument();
  });

  it("fechar antes de revelar não abre o vale", () => {
    hoje("2026-12-16");
    renderizar();
    fireEvent.click(papeisLivres()[0]!);
    fireEvent.click(dialogoAberto().getByRole("button", { name: "Fechar" }));
    expect(localStorage.getItem(ABERTOS)).toBeNull();
    expect(papeisLivres()).toHaveLength(3);
    tirarERevelar();
    expect(dialogoAberto().getByText("Vale McDonald's! 🍟")).toBeInTheDocument();
  });

  it("papel trancado mostra o aviso", () => {
    hoje("2026-12-20");
    localStorage.setItem(ABERTOS, '["mcdonalds"]');
    renderizar();
    fireEvent.click(screen.getAllByRole("button", { name: "Trancado até 30 de dezembro" })[0]!);
    const dialogo = dialogoAberto();
    expect(dialogo.getByRole("heading", { name: "Ei, curiosa!" })).toBeInTheDocument();
    expect(
      dialogo.getByText("O próximo vale só libera em 30 de dezembro. Um a cada duas semanas, combinado? 😌"),
    ).toBeInTheDocument();
    fireEvent.click(dialogo.getByRole("button", { name: "Tá bom" }));
    expect(document.querySelector("dialog[open]")).toBeNull();
  });

  it("vales acumulados saem um de cada vez, na ordem", () => {
    hoje("2027-01-13");
    renderizar();
    expect(screen.getByText("Tem três vales esperando você")).toBeInTheDocument();
    tirarERevelar();
    fireEvent.click(dialogoAberto().getByRole("button", { name: "Guardar na carteira" }));
    expect(screen.getByText("Tem dois vales esperando você")).toBeInTheDocument();
    tirarERevelar();
    expect(dialogoAberto().getByText("Vale Beijinho! 😘")).toBeInTheDocument();
  });

  it("a carteira mostra o mais novo primeiro e 'Quero usar' marca o pedido", () => {
    hoje("2026-12-31");
    localStorage.setItem(ABERTOS, '["mcdonalds","beijinho"]');
    renderizar();
    expect(carteira().getAllByRole("heading", { level: 4 }).map((h) => h.textContent)).toEqual([
      "Beijinho",
      "McDonald's",
    ]);
    const link = screen.getByRole("link", { name: "Quero usar o Vale McDonald's" });
    expect(link).toHaveAttribute("href", linkDoVale("5547999999999", valesDeTeste().lista[0]!));
    fireEvent.click(link);
    expect(screen.getByText("Pedido em 31 de dezembro. Agora é comigo.")).toBeInTheDocument();
    expect(screen.getByText("Pedido · 31 dez")).toBeInTheDocument();
    expect(localStorage.getItem(USADOS)).toBe('{"mcdonalds":"2026-12-31"}');
    expect(screen.queryByRole("link", { name: "Quero usar o Vale McDonald's" })).toBeNull();
  });

  it("vale que repete nunca ganha carimbo", () => {
    hoje("2026-12-31");
    localStorage.setItem(ABERTOS, '["mcdonalds","beijinho"]');
    renderizar();
    fireEvent.click(screen.getByRole("link", { name: "Quero usar o Vale Beijinho" }));
    expect(screen.getByRole("link", { name: "Quero usar o Vale Beijinho" })).toBeInTheDocument();
    expect(screen.queryByText(/^Pedido/)).toBeNull();
    expect(localStorage.getItem(USADOS)).toBeNull();
  });

  it("sem WhatsApp, 'Quero usar' é um botão que só marca", () => {
    hoje("2026-12-31");
    localStorage.setItem(ABERTOS, '["mcdonalds"]');
    renderizar({ whatsapp: null });
    expect(screen.queryByRole("link", { name: "Quero usar o Vale McDonald's" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Quero usar o Vale McDonald's" }));
    expect(screen.getByText("Pedido em 31 de dezembro. Agora é comigo.")).toBeInTheDocument();
  });

  it("depois do último vale", () => {
    hoje("2027-02-01");
    localStorage.setItem(ABERTOS, '["mcdonalds","beijinho","cinema"]');
    renderizar();
    expect(screen.getByText("Você já abriu todos os vales")).toBeInTheDocument();
    expect(screen.getByText("(por enquanto)")).toBeInTheDocument();
    expect(papeisLivres()).toHaveLength(0);
    expect(screen.queryAllByRole("button", { name: /^Trancado até/ })).toHaveLength(0);
  });

  it("carteira vazia", () => {
    hoje("2026-12-16");
    renderizar();
    expect(screen.getByText("Ainda vazia. Por pouco tempo.")).toBeInTheDocument();
  });

  it("revelar solta os corações uma vez, e fechar sem revelar não", () => {
    movimentoReduzido(false);
    hoje("2026-12-16");
    renderizar();
    fireEvent.click(papeisLivres()[0]!);
    fireEvent.click(dialogoAberto().getByRole("button", { name: "Fechar" }));
    expect(explosaoDeCoracoes).not.toHaveBeenCalled();
    tirarERevelar();
    expect(explosaoDeCoracoes).toHaveBeenCalledTimes(1);
  });
});
