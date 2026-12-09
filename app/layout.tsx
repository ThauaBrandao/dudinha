import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Providers } from "@/components/providers";
import { GrainOverlay } from "@/components/effects/grain-overlay";
import { Blobs } from "@/components/effects/blobs";
import { SCRIPT_TEMA } from "@/lib/tema";

// Texto genérico de propósito: aparece na prévia do link e não deve revelar nomes nem fotos.
export const metadata: Metadata = {
  title: "Nossa História 💌",
  description: "Tenho uma surpresa pra você.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFF5F7" },
    { media: "(prefers-color-scheme: dark)", color: "#140B1A" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Aplica o modo noite salvo antes da primeira pintura (sem piscar). */}
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>
        <Providers>
          <Blobs />
          {children}
          <GrainOverlay />
        </Providers>
      </body>
    </html>
  );
}
