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

const numero = new Intl.NumberFormat("pt-BR");
export const formatarNumero = (n: number) => numero.format(n);
