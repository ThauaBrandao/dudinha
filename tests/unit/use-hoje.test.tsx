import { act, renderHook } from "@testing-library/react";
import { useHoje } from "@/lib/use-hoje";

describe("useHoje", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-24T23:59:00-03:00"));
  });
  afterEach(() => vi.useRealTimers());

  it("devolve o dia de SP depois de montar", () => {
    const { result } = renderHook(() => useHoje());
    expect(result.current).toBe("2026-12-24");
  });

  it("vira o dia quando a aba volta a ficar visível", () => {
    const { result } = renderHook(() => useHoje());
    vi.setSystemTime(new Date("2026-12-25T00:01:00-03:00"));
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(result.current).toBe("2026-12-25");
  });

  it("vira o dia sozinho com a página aberta", () => {
    const { result } = renderHook(() => useHoje());
    act(() => {
      vi.advanceTimersByTime(2 * 60_000);
    });
    expect(result.current).toBe("2026-12-25");
  });
});
