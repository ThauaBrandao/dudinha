const TABELA: ReadonlyArray<readonly [number, string]> = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

/** Número inteiro em algarismos romanos (1..3999). Fora da faixa: "". */
export function romano(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return "";
  let resto = n;
  let saida = "";
  for (const [valor, simbolo] of TABELA) {
    while (resto >= valor) {
      saida += simbolo;
      resto -= valor;
    }
  }
  return saida;
}
