import { clsx, type ClassValue } from "clsx";

/**
 * Junta classes condicionais. Sem tailwind-merge de propósito: montar a configuração dele
 * custava ~50 ms no primeiro uso, bem no carregamento. Regra que isso exige: classes passadas
 * por fora (className) só ACRESCENTAM (margem, largura, transição…), nunca competem com as de
 * base do componente — para trocar um estilo de base, crie uma variante.
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
