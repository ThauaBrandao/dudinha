import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { romano } from "@/lib/romano";
import { HandwrittenText } from "./handwritten-text";
import { Reveal } from "@/components/effects/reveal";

type Props = {
  id: string;
  numero?: number;
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
  className?: string;
  /** Cabeçalho centralizado (padrão) ou alinhado à esquerda. */
  alinhamento?: "centro" | "esquerda";
};

export function Section({
  id,
  numero,
  titulo,
  subtitulo,
  children,
  className,
  alinhamento = "centro",
}: Props) {
  const tituloId = `${id}-titulo`;
  return (
    <section
      id={id}
      aria-labelledby={tituloId}
      data-secao={id}
      className={cn("section-pad relative scroll-mt-4 overflow-x-clip", className)}
    >
      <div className="container-page">
        <Reveal
          className={cn(
            "mb-12 flex flex-col gap-3 md:mb-16",
            alinhamento === "centro" ? "items-center text-center" : "items-start",
          )}
        >
          {numero ? (
            <p className="text-eyebrow font-medium uppercase text-gold-text">
              Capítulo {romano(numero)}
            </p>
          ) : null}
          <h2 id={tituloId} className="text-h1 font-medium">
            {titulo}
          </h2>
          {subtitulo ? <HandwrittenText className="mt-1">{subtitulo}</HandwrittenText> : null}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
