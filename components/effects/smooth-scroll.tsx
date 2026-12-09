"use client";

import { useEffect } from "react";
import { useExperiencia } from "@/components/experience-provider";
import { prefereMenosMovimento, registrarLenis } from "@/lib/scroll";

/**
 * Liga o Lenis (rolagem suave da roda do mouse). Só depois que o presente abre
 * (antes disso a rolagem está travada) e só com mouse/trackpad: no toque o Lenis
 * não suaviza nada e ficaria rodando um laço por quadro à toa.
 * Desligado em movimento reduzido.
 */
export function SmoothScroll() {
  const { aberto } = useExperiencia();

  useEffect(() => {
    if (!aberto || prefereMenosMovimento()) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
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
  }, [aberto]);

  return null;
}
