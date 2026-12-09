import { gravarJSON, lerJSON } from "@/lib/storage";

describe("storage", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
  });

  it("grava e lê com prefixo", () => {
    expect(gravarJSON("aberto", { quando: "hoje" })).toBe(true);
    expect(localStorage.getItem("nh:aberto")).toBe('{"quando":"hoje"}');
    expect(lerJSON("aberto", null)).toEqual({ quando: "hoje" });
  });

  it("devolve o padrão quando não existe", () => {
    expect(lerJSON("nada", 42)).toBe(42);
  });

  it("devolve o padrão com JSON corrompido", () => {
    localStorage.setItem("nh:cupons", "{quebrado");
    expect(lerJSON("cupons", {})).toEqual({});
  });

  it("não quebra quando o localStorage lança erro (aba anônima, WebView)", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceededError");
    });
    expect(lerJSON("aberto", false)).toBe(false);
    expect(gravarJSON("aberto", true)).toBe(false);
  });

  it("não quebra quando window.localStorage nem existe", () => {
    const original = Object.getOwnPropertyDescriptor(window, "localStorage")!;
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("acesso negado");
      },
    });
    try {
      expect(lerJSON("x", "padrão")).toBe("padrão");
      expect(gravarJSON("x", 1)).toBe(false);
    } finally {
      Object.defineProperty(window, "localStorage", original);
    }
  });
});
