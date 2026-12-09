"use client";

import { useEffect } from "react";
import { prefereMenosMovimento, registrarLenis } from "@/lib/scroll";

/** Liga o Lenis (rolagem suave da roda do mouse). Desligado em movimento reduzido. */
export function SmoothScroll() {
  useEffect(() => {
    if (prefereMenosMovimento()) return;
    let ativo = true;
    let destruir: (() => void) | undefined;

    import("lenis").then(({ default: Lenis }) => {
      if (!ativo) return;
      const lenis = new Lenis({ autoRaf: true, lerp: 0.12, anchors: true });
      registrarLenis(lenis);
      if (document.documentElement.style.overflow === "hidden") lenis.stop();
      destruir = () => {
        registrarLenis(null);
        lenis.destroy();
      };
    });

    return () => {
      ativo = false;
      destruir?.();
    };
  }, []);

  return null;
}
