const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

function partes(dataISO: string): [number, number, number] {
  const [a, m, d] = dataISO.slice(0, 10).split("-").map(Number);
  return [a ?? 0, m ?? 1, d ?? 1];
}

/** "2023-03-12" → "12 de março de 2023" (lê a data como calendário, sem fuso). */
export function formatarDataLonga(dataISO: string): string {
  const [a, m, d] = partes(dataISO);
  return `${d === 1 ? "1º" : d} de ${MESES[m - 1]} de ${a}`;
}

/** "2023-03-12" → "12 mar 2023" */
export function formatarDataCurta(dataISO: string): string {
  const [a, m, d] = partes(dataISO);
  return `${d} ${MESES[m - 1]!.slice(0, 3)} ${a}`;
}

/**
 * 1234567 → "1.234.567"; 1234.5 → "1.234,5".
 * Sem Intl de propósito: o primeiro formatador Intl da página carrega os dados de idioma e
 * custava dezenas de milissegundos no carregamento do celular, só para pôr pontos num número.
 */
export function formatarNumero(n: number): string {
  const [inteiro = "0", decimal] = String(Math.abs(n)).split(".");
  const comPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${n < 0 ? "-" : ""}${comPontos}${decimal ? `,${decimal}` : ""}`;
}
