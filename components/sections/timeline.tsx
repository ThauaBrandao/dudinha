"use client";

import { useEffect, useRef, useState } from "react";
import { m, useScroll, useSpring, useTransform } from "motion/react";
import { MapPin, ZoomIn } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Photo } from "@/components/ui/photo";
import { HeartIcon } from "@/components/ui/heart-icon";
import { LightboxSobDemanda, type SlideFoto } from "@/components/ui/lightbox-sob-demanda";
import { rotuloDoMarco } from "@/lib/datas";
import { DUR, EASE_OUT_SOFT } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { FotoInfo } from "@/lib/fotos";

export type MarcoComFoto = {
  /** AAAA-MM-DD, ou só AAAA; ausente num marco pendente sem previsão. */
  data?: string;
  /** Previsão em texto livre; aparece no lugar da data. */
  quando?: string;
  titulo: string;
  texto: string;
  local?: string;
  foto: FotoInfo | null;
  /** Ainda vai acontecer. */
  pendente?: boolean;
};

type Props = { marcos: MarcoComFoto[]; numero: number };

export function Timeline({ marcos, numero }: Props) {
  const lista = useRef<HTMLOListElement>(null);
  const [altura, setAltura] = useState(0);
  const [aberta, setAberta] = useState(-1);

  const { scrollYProgress } = useScroll({ target: lista, offset: ["start 65%", "end 65%"] });
  const progresso = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const yCoracao = useTransform(progresso, (p) => p * altura);

  useEffect(() => {
    const el = lista.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setAltura(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const comFoto = marcos.map((mc, i) => ({ mc, i })).filter(({ mc }) => mc.foto);
  const slides: SlideFoto[] = comFoto.map(({ mc }) => ({
    src: mc.foto!.src,
    width: mc.foto!.width,
    height: mc.foto!.height,
    alt: mc.titulo,
    title: mc.titulo,
    description: mc.pendente ? `Pendente · ${rotuloDoMarco(mc)}` : rotuloDoMarco(mc),
  }));

  return (
    <Section
      id="historia"
      numero={numero}
      titulo="Nossa história"
      subtitulo="do primeiro oi até aqui"
    >
      <ol ref={lista} className="relative mx-auto max-w-5xl">
        {/* Trilho e linha que se desenha com a rolagem */}
        <div aria-hidden className="absolute inset-y-0 left-5 w-0.5 -translate-x-1/2 md:left-1/2">
          <div className="bg-line absolute inset-0 rounded-full" />
          <m.div
            className="from-brand-rose-500 via-brand-rose-500 to-brand-gold-400 absolute inset-0 origin-top rounded-full bg-gradient-to-b"
            style={{ scaleY: progresso }}
          />
          <m.div className="absolute top-0 left-1/2 -mt-3.5 -ml-3.5 size-7" style={{ y: yCoracao }}>
            <HeartIcon className="text-heart size-7 drop-shadow-[0_2px_6px_rgb(224_96_126/0.5)]" />
          </m.div>
        </div>

        {marcos.map((marco, i) => {
          const direita = i % 2 === 1;
          const indiceSlide = comFoto.findIndex((c) => c.i === i);
          return (
            <li
              key={`${marco.data ?? "pendente"}-${i}`}
              className="relative grid pb-14 pl-12 last:pb-0 md:grid-cols-2 md:gap-16 md:pb-20 md:pl-0"
            >
              {/* Ponto na linha: cheio para o que já aconteceu, vazado para o que ainda vai acontecer */}
              <span
                aria-hidden
                className={cn(
                  "border-bg absolute top-2 left-5 size-3.5 -translate-x-1/2 rounded-full border-[3px] shadow-[0_0_0_2px_var(--gold)] md:left-1/2",
                  marco.pendente ? "bg-bg" : "bg-gold",
                )}
              />
              <m.article
                initial={{ opacity: 0, x: direita ? 36 : -36, y: 16 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, margin: "0px 0px -12% 0px" }}
                transition={{ duration: DUR.medio + 0.15, ease: EASE_OUT_SOFT }}
                className={cn(
                  "flex flex-col gap-3",
                  direita ? "md:col-start-2" : "md:col-start-1 md:items-end md:text-right",
                )}
              >
                <p className="text-eyebrow text-gold-text flex flex-wrap items-center gap-2 font-medium uppercase">
                  {marco.pendente ? (
                    <span className="border-gold rounded-full border border-dashed px-2.5 py-0.5">
                      Pendente
                    </span>
                  ) : null}
                  {marco.data ? (
                    <time dateTime={marco.data}>{rotuloDoMarco(marco)}</time>
                  ) : (
                    <span>{rotuloDoMarco(marco)}</span>
                  )}
                </p>
                <h3 className="text-h2 font-medium">{marco.titulo}</h3>
                {marco.local ? (
                  <p className="text-muted flex items-center gap-1.5 text-sm">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    {marco.local}
                  </p>
                ) : null}
                <p className="measure text-text">{marco.texto}</p>

                {/* Marco que já aconteceu e não tem foto fica só com o texto: um quadro vazio pareceria esquecido. */}
                {marco.foto || marco.pendente ? (
                  <div className="mt-2 w-full max-w-sm">
                    {marco.foto ? (
                      <button
                        type="button"
                        onClick={() => setAberta(indiceSlide)}
                        className="group shadow-paper ring-line relative block aspect-[4/3] w-full overflow-hidden rounded-md ring-1"
                        aria-label={`Ampliar foto: ${marco.titulo}`}
                      >
                        <Photo
                          foto={marco.foto}
                          alt={marco.titulo}
                          fill
                          sizes="(min-width: 768px) 24rem, 85vw"
                          className="ease-out-soft transition-transform duration-700 group-hover:scale-105"
                        />
                        <span className="bg-paper/90 text-brand-ink-900 shadow-soft absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full opacity-90">
                          <ZoomIn className="size-4" aria-hidden />
                        </span>
                      </button>
                    ) : (
                      <div className="border-gold/60 relative aspect-[4/3] w-full overflow-hidden rounded-md border-2 border-dashed">
                        <Photo
                          foto={null}
                          alt={`Foto: ${marco.titulo} (ainda vai acontecer)`}
                          fill
                          sizes="1px"
                        />
                      </div>
                    )}
                  </div>
                ) : null}
              </m.article>
            </li>
          );
        })}
      </ol>

      <LightboxSobDemanda slides={slides} index={aberta} onClose={() => setAberta(-1)} />
    </Section>
  );
}
