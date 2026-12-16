import { renderSVG } from "uqr";

/** O QR leva ao começo do site (portão e senha), nunca a uma seção. */
export function urlDoSite(origin: string): string {
  return origin.replace(/\/+$/, "") + "/";
}

/**
 * Só um endereço https com domínio de verdade serve para imprimir: localhost, *.local,
 * IPs (rede de casa) e http levariam o QR para um lugar que não abre no celular dela.
 */
export function ehEnderecoPublicado(origin: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) return false;
  if (host.startsWith("[")) return false; // IPv6
  return host.includes(".");
}

/** QR em SVG (nítido na impressão): correção M e margem branca de 4 módulos. */
export function svgDoQr(url: string): string {
  return renderSVG(url, { ecc: "M", border: 4, blackColor: "#2a1b22", whiteColor: "#ffffff" });
}
