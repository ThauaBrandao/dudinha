import { Caveat, DM_Sans, Fraunces, Great_Vibes } from "next/font/google";
import localFont from "next/font/local";

export const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

export const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

// Só as estrelas do final usam estas duas: sem pré-carregar, para a abertura do site continuar leve.
export const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  preload: false,
  display: "swap",
});

// O itálico da Fraunces (latino, eixos de peso e tamanho óptico) com um nome de família só dele:
// pelo next/font/google ele viraria a face itálica da "Fraunces" no site todo e mudaria os
// itálicos que hoje são inclinados pelo navegador (cartão, livros, cartas de Natal).
export const frauncesItalico = localFont({
  src: "./fontes/fraunces-italico-latin.woff2",
  style: "italic",
  weight: "100 900",
  preload: false,
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const fontVariables = `${fraunces.variable} ${dmSans.variable} ${caveat.variable}`;
