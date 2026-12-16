import { act, renderHook } from "@testing-library/react";
import { CHAVE_ABERTOS, CHAVE_USADOS, useVales } from "@/lib/use-vales";
import { valesDeTeste } from "../fixtures/vales";

const ABERTOS = "nh:vales:abertos";
const USADOS = "nh:vales:usados";
const v = valesDeTeste();

describe("useVales", () => {
  beforeEach(() => localStorage.clear());

  it("usa as chaves vales:abertos e vales:usados", () => {
    expect(CHAVE_ABERTOS).toBe("vales:abertos");
    expect(CHAVE_USADOS).toBe("vales:usados");
  });

  it("começa vazio", () => {
    const { result } = renderHook(() => useVales(v));
    expect(result.current.abertos).toEqual([]);
    expect(result.current.usados).toEqual({});
  });

  it("abrir grava a ordem e não repete", () => {
    const { result } = renderHook(() => useVales(v));
    act(() => result.current.abrir("cinema"));
    act(() => result.current.abrir("mcdonalds"));
    act(() => result.current.abrir("cinema"));
    expect(result.current.abertos).toEqual(["cinema", "mcdonalds"]);
    expect(localStorage.getItem(ABERTOS)).toBe('["cinema","mcdonalds"]');
  });

  it("usar grava o dia do primeiro pedido", () => {
    const { result } = renderHook(() => useVales(v));
    act(() => result.current.usar("mcdonalds", "2026-12-20"));
    act(() => result.current.usar("mcdonalds", "2026-12-25"));
    expect(result.current.usados).toEqual({ mcdonalds: "2026-12-20" });
    expect(localStorage.getItem(USADOS)).toBe('{"mcdonalds":"2026-12-20"}');
  });

  it("usar um vale que repete não grava nada", () => {
    const { result } = renderHook(() => useVales(v));
    act(() => result.current.usar("beijinho", "2026-12-20"));
    expect(result.current.usados).toEqual({});
    expect(localStorage.getItem(USADOS)).toBeNull();
  });

  it("limpa o que está salvo", () => {
    localStorage.setItem(ABERTOS, '["cinema","sumiu","cinema",3]');
    localStorage.setItem(
      USADOS,
      '{"mcdonalds":"2026-12-20","beijinho":"2026-12-21","cinema":"20/12","sumiu":"2026-12-20"}',
    );
    const { result } = renderHook(() => useVales(v));
    expect(result.current.abertos).toEqual(["cinema"]);
    expect(result.current.usados).toEqual({ mcdonalds: "2026-12-20" });
  });

  it("ignora o que está quebrado", () => {
    localStorage.setItem(ABERTOS, "{quebrado");
    localStorage.setItem(USADOS, "{quebrado");
    const { result } = renderHook(() => useVales(v));
    expect(result.current.abertos).toEqual([]);
    expect(result.current.usados).toEqual({});
  });
});
