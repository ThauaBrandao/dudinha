const PREFIXO = "nh:";

function armazenamento(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** Lê um JSON do localStorage. Qualquer falha (sem storage, JSON quebrado) → padrão. */
export function lerJSON<T>(chave: string, padrao: T): T {
  try {
    const bruto = armazenamento()?.getItem(PREFIXO + chave);
    return bruto == null ? padrao : (JSON.parse(bruto) as T);
  } catch {
    return padrao;
  }
}

/** Grava um JSON no localStorage. Devolve false se não deu para gravar. */
export function gravarJSON(chave: string, valor: unknown): boolean {
  try {
    const s = armazenamento();
    if (!s) return false;
    s.setItem(PREFIXO + chave, JSON.stringify(valor));
    return true;
  } catch {
    return false;
  }
}
