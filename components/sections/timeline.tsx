"use client";

import { useEffect, useRef, useState } from "react";
import { m, useScroll, useSpring, useTransform } from "motion/react";
import { MapPin, ZoomIn } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Photo } from "@/components/ui/photo";
import { HeartIcon } from "@/components/ui/heart-icon";
import { LightboxSobDemanda, type SlideFoto } from "@/components/ui/lightbox-sob-demanda";
import { formatarDataLonga } from "@/lib/datas";
import { DUR, EASE_OUT_SOFT } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { FotoInfo } from "@/lib/fotos";

export type MarcoComFoto = {
  data: string;
  titulo: string;
  texto: string;
  local?: string;
  foto: FotoInfo | null;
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
    description: formatarDataLonga(mc.data),
  }));

  return (
    <Section id="historia" numero={numero} titulo="Nossa história" subtitulo="do primeiro oi até aqui">
      <ol ref={lista} className="relative mx-auto max-w-5xl">
        {/* Trilho e linha que se desenha com a rolagem */}
        <div aria-hidden className="absolute inset-y-0 left-5 w-0.5 -translate-x-1/2 md:left-1/2">
          <div className="absolute inset-0 rounded-full bg-line" />
          <m.div
            className="absolute inset-0 origin-top rounded-full bg-gradient-to-b from-brand-rose-500 via-brand-rose-500 to-brand-gold-400"
            style={{ scaleY: progresso }}
          />
          <m.div className="absolute top-0 left-1/2 -ml-3.5 -mt-3.5 size-7" style={{ y: yCoracao }}>
            <HeartIcon className="size-7 text-heart drop-shadow-[0_2px_6px_rgb(224_96_126/0.5)]" />
          </m.div>
        </div>

        {marcos.map((marco, i) => {
          const direita = i % 2 === 1;
          const indiceSlide = comFoto.findIndex((c) => c.i === i);
          return (
            <li
              key={`${marco.data}-${i}`}
              className="relative grid pb-14 pl-12 last:pb-0 md:grid-cols-2 md:gap-16 md:pb-20 md:pl-0"
            >
              {/* Ponto na linha */}
              <span
                aria-hidden
                className="absolute top-2 left-5 size-3.5 -translate-x-1/2 rounded-full border-[3px] border-bg bg-gold shadow-[0_0_0_2px_var(--gold)] md:left-1/2"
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
                <p className="text-eyebrow font-medium uppercase text-gold-text">
                  <time dateTime={marco.data}>{formatarDataLonga(marco.data)}</time>
                </p>
                <h3 className="text-h2 font-medium">{marco.titulo}</h3>
                {marco.local ? (
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-4 shrink-0" aria-hidden />
                    {marco.local}
                  </p>
                ) : null}
                <p className="measure text-text">{marco.texto}</p>

                <div className="mt-2 w-full max-w-sm">
                  {marco.foto ? (
                    <button
                      type="button"
                      onClick={() => setAberta(indiceSlide)}
                      className="group relative block aspect-[4/3] w-full overflow-hidden rounded-md shadow-paper ring-1 ring-line"
                      aria-label={`Ampliar foto: ${marco.titulo}`}
                    >
                      <Photo
                        foto={marco.foto}
                        alt={marco.titulo}
                        fill
                        sizes="(min-width: 768px) 24rem, 85vw"
                        className="transition-transform duration-700 ease-out-soft group-hover:scale-105"
                      />
                      <span className="absolute right-2 bottom-2 flex size-9 items-center justify-center rounded-full bg-paper/90 text-brand-ink-900 opacity-90 shadow-soft">
                        <ZoomIn className="size-4" aria-hidden />
                      </span>
                    </button>
                  ) : (
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md ring-1 ring-line">
                      <Photo foto={null} alt={`Foto: ${marco.titulo} (em breve)`} fill sizes="1px" />
                    </div>
                  )}
                </div>
              </m.article>
            </li>
          );
        })}
      </ol>

      <LightboxSobDemanda slides={slides} index={aberta} onClose={() => setAberta(-1)} />
    </Section>
  );
}
