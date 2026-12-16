"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { m } from "motion/react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Photo } from "@/components/ui/photo";
import { HeartIcon } from "@/components/ui/heart-icon";
import { LightboxSobDemanda, type SlideFoto } from "@/components/ui/lightbox-sob-demanda";
import { rotacaoPolaroid } from "@/lib/aleatorio";
import { useArrastar } from "@/lib/use-arrastar";
import { formatarDataCurta, formatarDataLonga } from "@/lib/datas";
import { EASE_OUT_SOFT, SPRING_SUAVE } from "@/lib/motion";
import { cn } from "@/lib/cn";
import type { FotoInfo } from "@/lib/fotos";

/** Sem foto, a memória vira um bilhete: o `texto` (ou a legenda) escrito à mão no lugar da imagem. */
export type MemoriaComFoto = {
  legenda: string;
  texto?: string;
  data?: string;
  foto: FotoInfo | null;
};
type Props = { memorias: MemoriaComFoto[]; numero: number };

const PROPORCOES = [1, 4 / 5, 5 / 4, 1, 5 / 4, 4 / 5];

function proporcao(mem: MemoriaComFoto, i: number) {
  if (!mem.foto) return PROPORCOES[i % PROPORCOES.length]!;
  return Math.min(5 / 4, Math.max(4 / 5, mem.foto.width / mem.foto.height));
}

/** O que vai escrito no bilhete e o que fica na legenda embaixo (sem repetir a legenda). */
function textosDoBilhete(mem: MemoriaComFoto) {
  return mem.texto
    ? { corpo: mem.texto, legenda: mem.legenda }
    : { corpo: mem.legenda, legenda: "" };
}

function Bilhete({ texto }: { texto: string }) {
  return (
    <div
      className="text-brand-ink-900 absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center"
      style={{
        backgroundColor: "#fdf9f2",
        backgroundImage:
          "radial-gradient(120% 90% at 100% 100%, rgb(249 213 221 / 0.55) 0%, transparent 60%)",
      }}
    >
      <p className="font-hand line-clamp-6 text-[clamp(1.5rem,1.1rem+1.2vw,2rem)] leading-snug text-balance">
        {texto}
      </p>
      <HeartIcon className="text-brand-rose-500/70 w-6" />
    </div>
  );
}

function Polaroid({ mem, i, sizes }: { mem: MemoriaComFoto; i: number; sizes: string }) {
  const alt = mem.legenda || `Memória ${i + 1}`;
  const bilhete = mem.foto ? null : textosDoBilhete(mem);
  const legenda = bilhete ? bilhete.legenda : mem.legenda;
  return (
    <figure className="paper-texture rounded-paper shadow-paper relative p-3 pb-16">
      <span
        aria-hidden
        className="tape -top-2.5 left-1/2 -translate-x-1/2"
        style={{ rotate: `${rotacaoPolaroid(i + 50) / 1.5}deg` }}
      />
      <div
        className={cn(
          "relative w-full overflow-hidden",
          bilhete ? "ring-brand-ink-900/5 ring-1" : "bg-brand-blush-200",
        )}
        style={{ aspectRatio: String(proporcao(mem, i)) }}
      >
        {bilhete ? (
          <Bilhete texto={bilhete.corpo} />
        ) : (
          <Photo foto={mem.foto} alt={alt} fill sizes={sizes} />
        )}
      </div>
      <figcaption className="text-brand-ink-900 absolute inset-x-3 bottom-2.5 text-center">
        <span className="font-hand block truncate text-2xl leading-tight">{legenda}</span>
        {/* Espaço entre legenda e data no texto (os dois são blocos): sem ele, leitores e comandos de voz leem "legenda2 abr". */}{" "}
        {mem.data ? (
          <time dateTime={mem.data} className="font-hand block text-lg leading-none text-[#8a6420]">
            {formatarDataCurta(mem.data)}
          </time>
        ) : null}
      </figcaption>
    </figure>
  );
}

/**
 * Nome acessível do botão da polaroid. Precisa conter o texto visível (legenda e data),
 * para quem usa comando de voz conseguir "clicar em" o que está escrito (WCAG 2.5.3).
 */
function rotuloPolaroid(mem: MemoriaComFoto, i: number) {
  const data = mem.data ? formatarDataCurta(mem.data) : "";
  if (!mem.foto) {
    const { corpo, legenda } = textosDoBilhete(mem);
    return [corpo, legenda, data].filter(Boolean).join(" ");
  }
  return `Ampliar foto: ${[mem.legenda || `Memória ${i + 1}`, data].filter(Boolean).join(" ")}`;
}

function Carrossel({
  memorias,
  abrir,
}: {
  memorias: MemoriaComFoto[];
  abrir: (i: number) => void;
}) {
  const [viewport, api] = useEmblaCarousel({ align: "center", containScroll: false });
  const [atual, setAtual] = useState(0);

  useEffect(() => {
    if (!api) return;
    const aoSelecionar = () => setAtual(api.selectedScrollSnap());
    api.on("select", aoSelecionar);
    return () => {
      api.off("select", aoSelecionar);
    };
  }, [api]);

  const anterior = useCallback(() => api?.scrollPrev(), [api]);
  const proxima = useCallback(() => api?.scrollNext(), [api]);

  return (
    <div
      className="md:hidden"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Memórias em polaroid"
    >
      <div ref={viewport} className="-mx-5 overflow-hidden px-5 py-6">
        <div className="flex touch-pan-y">
          {memorias.map((mem, i) => (
            <div
              key={i}
              className="min-w-0 shrink-0 grow-0 basis-[78%] px-3"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} de ${memorias.length}`}
            >
              <button
                type="button"
                onClick={() => (i === atual ? abrir(i) : api?.scrollTo(i))}
                className="ease-out-soft block w-full transition-transform duration-500"
                style={{
                  transform: `rotate(${rotacaoPolaroid(i)}deg) scale(${i === atual ? 1 : 0.92})`,
                }}
                aria-label={rotuloPolaroid(mem, i)}
              >
                <Polaroid mem={mem} i={i} sizes="78vw" />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-2 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={anterior}
          disabled={atual === 0}
          aria-label="Memória anterior"
          className="bg-surface text-strong shadow-soft ring-line flex size-11 items-center justify-center rounded-full ring-1 disabled:opacity-40"
        >
          <ChevronLeft className="size-5" />
        </button>
        <p
          className="tabular font-hand text-muted min-w-16 text-center text-2xl"
          aria-live="polite"
        >
          {atual + 1} / {memorias.length}
        </p>
        <button
          type="button"
          onClick={proxima}
          disabled={atual === memorias.length - 1}
          aria-label="Próxima memória"
          className="bg-surface text-strong shadow-soft ring-line flex size-11 items-center justify-center rounded-full ring-1 disabled:opacity-40"
        >
          <ChevronRight className="size-5" />
        </button>
      </div>
    </div>
  );
}

function PolaroidArrastavel({
  mem,
  i,
  mesa,
  noTopo,
  trazerAoTopo,
  abrir,
}: {
  mem: MemoriaComFoto;
  i: number;
  mesa: RefObject<HTMLDivElement | null>;
  noTopo: boolean;
  trazerAoTopo: () => void;
  abrir: (i: number) => void;
}) {
  const r = rotacaoPolaroid(i);
  const { x, y, arrastou, handlers } = useArrastar({ eixo: "xy", limite: mesa });

  return (
    <m.div
      className="relative mb-12 break-inside-avoid"
      style={{ zIndex: noTopo ? 20 : 1 }}
      initial={{ opacity: 0, y: -70, rotate: r - 12, scale: 1.08 }}
      whileInView={{ opacity: 1, y: 0, rotate: r, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{
        ...SPRING_SUAVE,
        delay: (i % 6) * 0.08,
        opacity: { duration: 0.4, ease: EASE_OUT_SOFT },
      }}
      whileHover={{ scale: 1.03 }}
    >
      {/* Camada interna arrastável: a externa cuida da entrada, esta só do arraste. */}
      <m.button
        type="button"
        {...handlers}
        onPointerDown={(e) => {
          trazerAoTopo();
          handlers.onPointerDown(e);
        }}
        onClick={() => !arrastou.current && abrir(i)}
        style={{ x, y }}
        className="block w-full cursor-grab touch-none text-left select-none active:cursor-grabbing"
        aria-label={rotuloPolaroid(mem, i)}
      >
        <Polaroid mem={mem} i={i} sizes="(min-width: 1024px) 22rem, 45vw" />
      </m.button>
    </m.div>
  );
}

function Mesa({ memorias, abrir }: { memorias: MemoriaComFoto[]; abrir: (i: number) => void }) {
  const mesa = useRef<HTMLDivElement>(null);
  const [topo, setTopo] = useState<number | null>(null);

  return (
    <div ref={mesa} className="relative hidden columns-2 gap-10 md:block lg:columns-3">
      {memorias.map((mem, i) => (
        <PolaroidArrastavel
          key={i}
          mem={mem}
          i={i}
          mesa={mesa}
          noTopo={topo === i}
          trazerAoTopo={() => setTopo(i)}
          abrir={abrir}
        />
      ))}
    </div>
  );
}

export function PolaroidGallery({ memorias, numero }: Props) {
  const [aberta, setAberta] = useState(-1);

  const comFoto = memorias.map((mem, i) => ({ mem, i })).filter(({ mem }) => mem.foto);
  const slides: SlideFoto[] = comFoto.map(({ mem }) => ({
    src: mem.foto!.src,
    width: mem.foto!.width,
    height: mem.foto!.height,
    alt: mem.legenda,
    title: mem.legenda,
    description: mem.data ? formatarDataLonga(mem.data) : undefined,
  }));
  const abrir = (i: number) => {
    const s = comFoto.findIndex((c) => c.i === i);
    if (s >= 0) setAberta(s);
  };

  return (
    <Section
      id="memorias"
      numero={numero}
      titulo="Memórias"
      subtitulo="pequenos pedaços de nós"
      className={cn("overflow-x-clip")}
    >
      <p className="text-muted mx-auto -mt-6 mb-10 max-w-md text-center text-sm md:-mt-8">
        {slides.length > 0 ? (
          <>
            <span className="md:hidden">Deslize para o lado e toque na foto para ampliar.</span>
            <span className="hidden md:inline">
              Arraste as memórias pela mesa e clique na foto para ampliar.
            </span>
          </>
        ) : (
          <>
            <span className="md:hidden">Deslize para o lado.</span>
            <span className="hidden md:inline">Arraste as memórias pela mesa.</span>
          </>
        )}
      </p>
      <Carrossel memorias={memorias} abrir={abrir} />
      <Mesa memorias={memorias} abrir={abrir} />
      <LightboxSobDemanda slides={slides} index={aberta} onClose={() => setAberta(-1)} />
    </Section>
  );
}
