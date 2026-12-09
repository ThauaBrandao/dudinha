import type { ReactNode } from "react";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Providers } from "@/components/providers";
import { GrainOverlay } from "@/components/effects/grain-overlay";
import { Blobs } from "@/components/effects/blobs";
import { SCRIPT_TEMA } from "@/lib/tema";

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
