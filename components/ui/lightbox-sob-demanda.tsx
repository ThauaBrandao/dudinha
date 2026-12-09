"use client";

import dynamic from "next/dynamic";
import type { SlideFoto } from "./lightbox";

export type { SlideFoto };

const FotoLightbox = dynamic(() => import("./lightbox"), { ssr: false });

/** Só monta (e só baixa o código do lightbox) quando index >= 0. */
export function LightboxSobDemanda({
  slides,
  index,
  onClose,
}: {
  slides: SlideFoto[];
  index: number;
  onClose: () => void;
}) {
  if (index < 0 || slides.length === 0) return null;
  return <FotoLightbox slides={slides} index={index} onClose={onClose} />;
}
