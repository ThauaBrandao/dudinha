"use client";

import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";

export type SlideFoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  title?: string;
  description?: string;
};

type Props = { slides: SlideFoto[]; index: number; onClose: () => void };

/** Lightbox com zoom e legenda. Carregado sob demanda (ver lightbox-sob-demanda.tsx). */
export default function FotoLightbox({ slides, index, onClose }: Props) {
  return (
    <Lightbox
      open
      index={index}
      close={onClose}
      slides={slides}
      plugins={[Zoom, Captions]}
      carousel={{ finite: slides.length <= 1 }}
      controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
      zoom={{ maxZoomPixelRatio: 2.5, scrollToZoom: true }}
      captions={{ descriptionTextAlign: "center", descriptionMaxLines: 4 }}
      labels={{
        Previous: "Foto anterior",
        Next: "Próxima foto",
        Close: "Fechar",
        "Zoom in": "Aproximar",
        "Zoom out": "Afastar",
        Lightbox: "Visualizador de fotos",
        Carousel: "Fotos",
        Slide: "Foto",
        "{index} of {total}": "{index} de {total}",
      }}
      styles={{
        container: { backgroundColor: "rgb(20 11 26 / 0.94)" },
        captionsTitle: { fontFamily: "var(--font-caveat)", fontSize: "1.75rem", fontWeight: 600 },
        captionsDescription: { fontFamily: "var(--font-dm-sans)" },
      }}
      render={{ buttonPrev: slides.length <= 1 ? () => null : undefined, buttonNext: slides.length <= 1 ? () => null : undefined }}
    />
  );
}
