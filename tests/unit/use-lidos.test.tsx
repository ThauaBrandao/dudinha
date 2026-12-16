import { act, renderHook } from "@testing-library/react";
import { CHAVE_LIDOS, CHAVE_ULTIMA, useLidos } from "@/lib/use-lidos";

const CHAVE = "nh:" + CHAVE_LIDOS;
const CHAVE_DIA = "nh:" + CHAVE_ULTIMA;
const ids = ["a", "b", "c"] as const;

describe("useLidos", () => {
  beforeEach(() => localStorage.clear());

  it("usa a chave estante:lidos", () => {
    expect(CHAVE_LIDOS).toBe("estante:lidos");
  });

  it("lê o progresso salvo", () => {
    localStorage.setItem(CHAVE, '["b"]');
    const { result } = renderHook(() => useLidos(ids));
    expect(result.current.lidos.has("b")).toBe(true);
    expect(result.current.lidos.size).toBe(1);
  });

  it("marca e grava na ordem da estante", () => {
    localStorage.setItem(CHAVE, '["b"]');
    const { result } = renderHook(() => useLidos(ids));
    act(() => result.current.marcar("a"));
    expect(localStorage.getItem(CHAVE)).toBe('["a","b"]');
    expect(result.current.lidos.has("a")).toBe(true);
  });

  it("marcar duas vezes não duplica", () => {
    const { result } = renderHook(() => useLidos(ids));
    act(() => result.current.marcar("a"));
    act(() => result.current.marcar("a"));
    expect(result.current.lidos.size).toBe(1);
    expect(localStorage.getItem(CHAVE)).toBe('["a"]');
  });

  it("ignora progresso corrompido", () => {
    localStorage.setItem(CHAVE, "{quebrado");
    const { result } = renderHook(() => useLidos(ids));
    expect(result.current.lidos.size).toBe(0);
  });

  it("ignora id desconhecido", () => {
    const { result } = renderHook(() => useLidos(ids));
    act(() => result.current.marcar("zzz"));
    expect(result.current.lidos.size).toBe(0);
    expect(localStorage.getItem(CHAVE)).toBeNull();
  });

  describe("dia da última carta", () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date("2026-12-25T10:00:00-03:00"));
    });
    afterEach(() => vi.useRealTimers());

    it("usa a chave estante:ultimaCarta", () => {
      expect(CHAVE_ULTIMA).toBe("estante:ultimaCarta");
    });

    it("grava o dia (SP) ao marcar um livro novo", () => {
      const { result } = renderHook(() => useLidos(ids));
      act(() => result.current.marcar("a"));
      expect(localStorage.getItem(CHAVE_DIA)).toBe('"2026-12-25"');
      expect(result.current.ultimaCarta).toBe("2026-12-25");
    });

    it("marcar de novo um livro já lido não muda o dia", () => {
      localStorage.setItem(CHAVE, '["a"]');
      localStorage.setItem(CHAVE_DIA, '"2026-12-20"');
      const { result } = renderHook(() => useLidos(ids));
      act(() => result.current.marcar("a"));
      expect(localStorage.getItem(CHAVE_DIA)).toBe('"2026-12-20"');
      expect(result.current.ultimaCarta).toBe("2026-12-20");
    });

    it("não apaga o que outra aba gravou depois desta montar", () => {
      const { result } = renderHook(() => useLidos(ids));
      localStorage.setItem(CHAVE, '["a"]');
      act(() => result.current.marcar("b"));
      expect(localStorage.getItem(CHAVE)).toBe('["a","b"]');
      expect(result.current.lidos.has("a")).toBe(true);
    });

    it("carta já aberta noutra aba não muda o dia da última", () => {
      const { result } = renderHook(() => useLidos(ids));
      localStorage.setItem(CHAVE, '["a"]');
      localStorage.setItem(CHAVE_DIA, '"2026-12-18"');
      act(() => result.current.marcar("a"));
      expect(localStorage.getItem(CHAVE_DIA)).toBe('"2026-12-18"');
      expect(result.current.ultimaCarta).toBe("2026-12-18");
      expect(result.current.lidos.has("a")).toBe(true);
    });

    it("lê o dia salvo", () => {
      localStorage.setItem(CHAVE_DIA, '"2026-12-20"');
      const { result } = renderHook(() => useLidos(ids));
      expect(result.current.ultimaCarta).toBe("2026-12-20");
    });

    it("ignora dia corrompido", () => {
      for (const lixo of ["{quebrado", '"25/12/2026"']) {
        localStorage.setItem(CHAVE_DIA, lixo);
        const { result, unmount } = renderHook(() => useLidos(ids));
        expect(result.current.ultimaCarta).toBeNull();
        unmount();
      }
    });
  });
});
