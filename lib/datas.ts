const MESES = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

function partes(dataISO: string): [number, number, number] {
  const [a, m, d] = dataISO.slice(0, 10).split("-").map(Number);
  return [a ?? 0, m ?? 1, d ?? 1];
}

const SO_ANO = /^\d{4}$/;

/** "2023-03-12" → "12 de março de 2023" (lê a data como calendário, sem fuso); "2027" → "2027". */
export function formatarDataLonga(dataISO: string): string {
  if (SO_ANO.test(dataISO)) return dataISO;
  const [a, m, d] = partes(dataISO);
  return `${d === 1 ? "1º" : d} de ${MESES[m - 1]} de ${a}`;
}

/** "2026-12-25" → "25 de dezembro"; "2027-01-01" → "1º de janeiro". */
export function formatarDiaEMes(dataISO: string): string {
  const [, m, d] = partes(dataISO);
  return `${d === 1 ? "1º" : d} de ${MESES[m - 1]}`;
}

/** O que aparece no lugar da data de um marco: a previsão em texto livre, a data ou "sem data prevista". */
export function rotuloDoMarco(mc: { data?: string; quando?: string }): string {
  if (mc.quando) return mc.quando;
  return mc.data ? formatarDataLonga(mc.data) : "sem data prevista";
}

/** "2023-03-12" → "12 mar 2023"; "2027" → "2027". */
export function formatarDataCurta(dataISO: string): string {
  if (SO_ANO.test(dataISO)) return dataISO;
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
