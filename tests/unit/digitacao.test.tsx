import { act, renderHook } from "@testing-library/react";
import { useDigitacao } from "@/lib/digitacao";

function movimentoReduzido(reduzido: boolean) {
  window.matchMedia = vi.fn().mockImplementation((q: string) => ({
    matches: reduzido && q.includes("reduce"),
    media: q,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

describe("useDigitacao", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    movimentoReduzido(false);
  });
  afterEach(() => vi.useRealTimers());

  it("não mostra nada enquanto inativo", () => {
    const { result } = renderHook(() => useDigitacao("Oi, amor.", { ativo: false }));
    expect(result.current.visivel).toBe("");
    expect(result.current.completo).toBe(false);
  });

  it("revela o texto aos poucos e termina completo", () => {
    const texto = "a".repeat(100);
    const { result } = renderHook(() => useDigitacao(texto, { ativo: true, cps: 50 }));
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.visivel.length).toBeGreaterThan(30);
    expect(result.current.visivel.length).toBeLessThan(100);
    act(() => vi.advanceTimersByTime(2000));
    expect(result.current.visivel).toBe(texto);
    expect(result.current.completo).toBe(true);
  });

  it("pular() mostra tudo na hora", () => {
    const { result } = renderHook(() => useDigitacao("Texto comprido da carta", { ativo: true }));
    act(() => result.current.pular());
    expect(result.current.visivel).toBe("Texto comprido da carta");
    expect(result.current.completo).toBe(true);
  });

  it("com movimento reduzido mostra tudo de cara", () => {
    movimentoReduzido(true);
    const { result } = renderHook(() => useDigitacao("Sem animação", { ativo: true }));
    act(() => vi.advanceTimersByTime(0));
    expect(result.current.visivel).toBe("Sem animação");
  });
});
