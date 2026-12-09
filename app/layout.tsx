import type { ReactNode } from "react";
import "./globals.css";
import { fontVariables } from "./fonts";
import { Providers } from "@/components/providers";
import { GrainOverlay } from "@/components/effects/grain-overlay";
import { Blobs } from "@/components/effects/blobs";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={fontVariables} suppressHydrationWarning>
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
