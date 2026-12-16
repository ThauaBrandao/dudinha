import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { CapituloNatal } from "@/components/sections/estante/capitulo-natal";
import { explosaoDeCoracoes } from "@/lib/confete";
import { linkWhatsApp } from "@/lib/estante";
import { livrosDeTeste, movimentoReduzido } from "../fixtures/estante";
import type { Bloqueio } from "@/content/schema";

vi.mock("@/lib/confete", () => ({ explosaoDeCoracoes: vi.fn() }));

const CHAVE = "nh:estante:lidos";
const IDS = livrosDeTeste().map((l) => l.id);

function renderizar(
  { whatsapp, bloqueio }: { whatsapp?: string; bloqueio?: Bloqueio } = { whatsapp: "5573998139123" },
) {
  return render(
    <CapituloNatal
      numero={5}
      titulo="Capítulo de Natal"
      subtitulo="as próximas páginas são suas"
      livros={livrosDeTeste()}
      vazios={{ quantidade: 2, legenda: "os próximos, a gente escolhe junto" }}
      ele="Thauã"
      whatsapp={whatsapp}
      bloqueio={bloqueio}
    />,
  );
}

/** O jsdom põe um espaço depois do <em> no nome acessível ("Noite ?"); o navegador não. */
const pergunta = (titulo: string) => new RegExp(`^Você terminou ${titulo} ?\\?$`);

const dialogoAberto = () => document.querySelector<HTMLDialogElement>("dialog[open]");
const salvos = () => JSON.parse(localStorage.getItem(CHAVE) ?? "null") as string[] | null;
const envelope = (titulo: string, estado: "lacrada" | "aberta") =>
  screen.getByRole("button", { name: `Carta: abra quando terminar ${titulo} (${estado})` });

const envelopeTrancado = (titulo: string, dia: string) =>
  screen.getByRole("button", { name: `Carta: abra quando terminar ${titulo} (trancada até ${dia})` });

function terminar(titulo: string) {
  fireEvent.click(envelope(titulo, "lacrada"));
  fireEvent.click(within(dialogoAberto()!).getByRole("button", { name: "Terminei!" }));
}

describe("CapituloNatal: cartas", () => {
  beforeEach(() => {
    localStorage.clear();
    movimentoReduzido(true);
    vi.mocked(explosaoDeCoracoes).mockClear();
  });

  describe("barra de progresso", () => {
    it("começa com todas as cartas lacradas", () => {
      renderizar();
      expect(screen.getByText("Nenhum livro terminado ainda. As 9 cartas estão lacradas.")).toBeInTheDocument();
    });

    it("conta os livros terminados", () => {
      localStorage.setItem(CHAVE, JSON.stringify(IDS.slice(0, 3)));
      renderizar();
      expect(screen.getByText("3 de 9 livros terminados.")).toBeInTheDocument();
    });

    it("comemora quando os 9 estão terminados", () => {
      localStorage.setItem(CHAVE, JSON.stringify(IDS));
      renderizar();
      expect(screen.getByText("Os 9 livros terminados. Todas as cartas abertas ♥")).toBeInTheDocument();
    });
  });

  it("pergunta antes de abrir uma carta lacrada", () => {
    renderizar();
    fireEvent.click(envelope("Coroa da Meia-Noite", "lacrada"));
    const dialogo = within(dialogoAberto()!);
    expect(dialogo.getByRole("heading", { name: pergunta("Coroa da Meia-Noite") })).toBeInTheDocument();
    expect(dialogo.getByRole("button", { name: "Terminei!" })).toBeInTheDocument();
    expect(dialogo.getByRole("button", { name: "Ainda não" })).toBeInTheDocument();
  });

  it("'Ainda não' fecha sem marcar nada", () => {
    renderizar();
    fireEvent.click(envelope("Coroa da Meia-Noite", "lacrada"));
    fireEvent.click(within(dialogoAberto()!).getByRole("button", { name: "Ainda não" }));
    expect(dialogoAberto()).toBeNull();
    expect(localStorage.getItem(CHAVE)).toBeNull();
  });

  it("'Terminei!' abre a carta, salva e marca o envelope e a lombada", () => {
    renderizar();
    terminar("Coroa da Meia-Noite");
    const dialogo = within(dialogoAberto()!);
    expect(dialogo.getByText("Carta do livro 3.")).toBeInTheDocument();
    expect(dialogo.queryByText(/EXEMPLO:/)).toBeNull();
    expect(dialogo.getByText("texto de exemplo")).toBeInTheDocument();
    expect(salvos()).toEqual(["coroa-da-meia-noite"]);
    expect(envelope("Coroa da Meia-Noite", "aberta")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Coroa da Meia-Noite, lido. Tirar da estante" })).toBeInTheDocument();
  });

  it("não mostra o selo de exemplo numa carta de verdade", () => {
    renderizar();
    terminar("Quarta Asa");
    const dialogo = within(dialogoAberto()!);
    expect(dialogo.getByText("Carta da Quarta Asa.")).toBeInTheDocument();
    expect(dialogo.queryByText("texto de exemplo")).toBeNull();
  });

  it("clique duplo em 'Terminei!' salva o livro uma vez só", () => {
    movimentoReduzido(false);
    vi.useFakeTimers();
    try {
      renderizar();
      fireEvent.click(envelope("Coroa da Meia-Noite", "lacrada"));
      const botao = within(dialogoAberto()!).getByRole("button", { name: "Terminei!" });
      fireEvent.click(botao);
      fireEvent.click(botao);
      act(() => vi.advanceTimersByTime(2000));
      expect(salvos()).toEqual(["coroa-da-meia-noite"]);
      expect(within(dialogoAberto()!).getByText("Carta do livro 3.")).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  describe("Contar pro Thauã", () => {
    it("leva ao WhatsApp dele com o livro na mensagem", () => {
      renderizar();
      terminar("Coroa da Meia-Noite");
      const link = within(dialogoAberto()!).getByRole("link", { name: "Contar pro Thauã" });
      expect(link).toHaveAttribute("href", linkWhatsApp("5573998139123", "Coroa da Meia-Noite"));
    });

    it("não aparece sem número", () => {
      renderizar({});
      terminar("Coroa da Meia-Noite");
      expect(within(dialogoAberto()!).queryByRole("link", { name: "Contar pro Thauã" })).toBeNull();
    });
  });

  it("abre direto a carta já lida, sem a pergunta", () => {
    localStorage.setItem(CHAVE, '["coroa-da-meia-noite"]');
    renderizar();
    fireEvent.click(envelope("Coroa da Meia-Noite", "aberta"));
    const dialogo = within(dialogoAberto()!);
    expect(dialogo.getByText("Carta do livro 3.")).toBeInTheDocument();
    expect(dialogo.queryByRole("button", { name: "Terminei!" })).toBeNull();
  });

  describe("confete", () => {
    it("solta os corações ao terminar o 9º livro", () => {
      localStorage.setItem(CHAVE, JSON.stringify(IDS.filter((id) => id !== "quarta-asa")));
      renderizar();
      terminar("Quarta Asa");
      expect(explosaoDeCoracoes).toHaveBeenCalledTimes(1);
    });

    it("não solta antes do último livro", () => {
      renderizar();
      terminar("Coroa da Meia-Noite");
      expect(explosaoDeCoracoes).not.toHaveBeenCalled();
    });

    it("não solta ao carregar nem ao reabrir com os 9 já lidos", () => {
      localStorage.setItem(CHAVE, JSON.stringify(IDS));
      renderizar();
      fireEvent.click(envelope("Quarta Asa", "aberta"));
      expect(explosaoDeCoracoes).not.toHaveBeenCalled();
    });
  });

  it("'Ver a carta deste livro' troca o livro aberto pela carta dele", () => {
    renderizar();
    fireEvent.click(screen.getByRole("button", { name: "Coroa da Meia-Noite. Tirar da estante" }));
    fireEvent.click(within(dialogoAberto()!).getByRole("button", { name: "Ver a carta deste livro" }));
    expect(document.querySelectorAll("dialog[open]")).toHaveLength(1);
    expect(
      within(dialogoAberto()!).getByRole("heading", { name: pergunta("Coroa da Meia-Noite") }),
    ).toBeInTheDocument();
  });

  describe("bloqueio", () => {
    const b = { inicio: "2026-12-18", intervaloDias: 7 };
    const CHAVE_DIA = "nh:estante:ultimaCarta";

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-12-20T12:00:00-03:00"));
    });
    afterEach(() => vi.useRealTimers());

    it("mostra quando a próxima carta abre", () => {
      renderizar({ bloqueio: b });
      expect(screen.getByText("A próxima carta abre em 25 de dezembro (daqui a 5 dias).")).toBeInTheDocument();
      expect(envelopeTrancado("Coroa da Meia-Noite", "25 de dezembro")).toBeInTheDocument();
    });

    it("carta trancada mostra o aviso, sem 'Terminei!'", () => {
      renderizar({ bloqueio: b });
      fireEvent.click(envelopeTrancado("Coroa da Meia-Noite", "25 de dezembro"));
      const dialogo = within(dialogoAberto()!);
      expect(dialogo.getByRole("heading", { name: "Ei, curiosa!" })).toBeInTheDocument();
      expect(
        dialogo.getByText("A próxima carta só abre em 25 de dezembro. Uma por semana, combinado? 😌"),
      ).toBeInTheDocument();
      expect(dialogo.queryByRole("button", { name: "Terminei!" })).toBeNull();
      fireEvent.click(dialogo.getByRole("button", { name: "Tá bom" }));
      expect(dialogoAberto()).toBeNull();
      expect(localStorage.getItem(CHAVE)).toBeNull();
    });

    it("no dia de abrir, abre uma e tranca as outras por uma semana", () => {
      vi.setSystemTime(new Date("2026-12-25T00:00:30-03:00"));
      renderizar({ bloqueio: b });
      expect(screen.queryByText(/A próxima carta abre/)).toBeNull();
      terminar("Coroa da Meia-Noite");
      expect(localStorage.getItem(CHAVE_DIA)).toBe('"2026-12-25"');
      act(() => dialogoAberto()!.close());
      expect(envelopeTrancado("Quarta Asa", "1º de janeiro")).toBeInTheDocument();
    });

    it("carta já aberta continua abrindo com a trava ativa", () => {
      localStorage.setItem(CHAVE, '["coroa-da-meia-noite"]');
      localStorage.setItem(CHAVE_DIA, '"2026-12-19"');
      renderizar({ bloqueio: b });
      fireEvent.click(envelope("Coroa da Meia-Noite", "aberta"));
      expect(within(dialogoAberto()!).getByText("Carta do livro 3.")).toBeInTheDocument();
    });

    it("depois da 9ª carta, não anuncia uma próxima", () => {
      localStorage.setItem(CHAVE, JSON.stringify(IDS));
      localStorage.setItem(CHAVE_DIA, '"2026-12-20"');
      renderizar({ bloqueio: b });
      expect(screen.getByText("Os 9 livros terminados. Todas as cartas abertas ♥")).toBeInTheDocument();
      expect(screen.queryByText(/A próxima carta abre/)).toBeNull();
    });

    it("'Ver a carta deste livro' com a trava ativa leva ao aviso", () => {
      renderizar({ bloqueio: b });
      fireEvent.click(screen.getByRole("button", { name: "Coroa da Meia-Noite. Tirar da estante" }));
      fireEvent.click(within(dialogoAberto()!).getByRole("button", { name: "Ver a carta deste livro" }));
      expect(within(dialogoAberto()!).getByRole("heading", { name: "Ei, curiosa!" })).toBeInTheDocument();
    });
  });
});
