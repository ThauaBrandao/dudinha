"use client";

import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { FastForward } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { useDigitacao } from "@/lib/digitacao";
import { vibrar } from "@/lib/haptics";
import { prefereMenosMovimento } from "@/lib/scroll";
import { EASE_IN_OUT, EASE_OUT_SOFT, SPRING_SUAVE } from "@/lib/motion";

type Props = {
  numero: number;
  texto: string;
  saudacao?: string;
  assinatura?: string;
  ele: string;
};

type Fase = "fechada" | "abrindo" | "lendo";

function Selo({ quebrado }: { quebrado: boolean }) {
  const coracao =
    "M20 27.5c-3.6-2.8-8.4-6.2-8.5-10.7-.1-2.8 2.1-4.8 4.5-4.7 1.7.1 3 1.1 4 2.5 1-1.5 2.3-2.6 4.1-2.6 2.5 0 4.4 2.1 4.2 4.9-.2 4.4-4.9 7.8-8.3 10.6Z";
  return (
    <div className="pointer-events-none absolute top-[50%] left-1/2 z-30 size-16 -translate-x-1/2 -translate-y-1/2">
      {[-1, 1].map((lado) => (
        <m.svg
          key={lado}
          viewBox="0 0 40 40"
          className="absolute inset-0 size-full drop-shadow-[0_3px_4px_rgb(42_27_34/0.35)]"
          style={{ clipPath: lado < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }}
          animate={quebrado ? { x: lado * 26, y: 30, rotate: lado * 35, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT_SOFT }}
        >
          <path
            d="M20 1.5c3 0 4.6 1.8 7.4 2.4 2.9.6 5.1-.2 7 2 1.9 2.1 1 4.4 1.9 7.2.9 2.8 2.7 4 2.6 7s-2 4.2-2.8 7c-.8 2.9.2 5.1-1.8 7.2-2 2.2-4.3 1.3-7.1 2.1-2.8.8-4.2 2.6-7.2 2.6s-4.4-1.9-7.2-2.6c-2.8-.8-5.1.1-7.1-2.1-2-2.1-1-4.3-1.8-7.2C3 25.3 1.1 24 1.1 21s1.8-4.2 2.6-7c.9-2.8 0-5.1 1.9-7.2s4.1-1.4 7-2C15.4 3.3 17 1.5 20 1.5Z"
            fill="#8E2A48"
          />
          <circle cx="20" cy="20" r="12.5" fill="none" stroke="#6B1F3A" strokeWidth="1.2" opacity="0.7" />
          <path d={coracao} fill="#D4A657" opacity="0.9" />
        </m.svg>
      ))}
    </div>
  );
}

function Envelope({ fase, aoAbrir }: { fase: Fase; aoAbrir: () => void }) {
  const abrindo = fase !== "fechada";
  return (
    <button
      type="button"
      onClick={aoAbrir}
      disabled={abrindo}
      aria-label="Toque no selo para abrir a carta"
      className="perspective group relative mx-auto block aspect-[3/2] w-[min(22rem,86vw)] disabled:cursor-default"
    >
      {/* Fundo do envelope */}
      <div className="absolute inset-0 rounded-md bg-[#eadbc4] shadow-paper" />

      {/* Carta dentro */}
      <m.div
        className="paper-texture absolute inset-x-[7%] top-[6%] bottom-[8%] z-10 rounded-sm shadow-soft"
        animate={abrindo ? { y: "-58%" } : { y: 0 }}
        transition={{ duration: 0.8, delay: abrindo ? 0.75 : 0, ease: EASE_OUT_SOFT }}
      >
        <div className="mx-5 mt-5 space-y-2" aria-hidden>
          <div className="h-1.5 w-1/3 rounded bg-brand-wine-800/15" />
          <div className="h-1.5 w-5/6 rounded bg-brand-wine-800/10" />
          <div className="h-1.5 w-4/6 rounded bg-brand-wine-800/10" />
        </div>
      </m.div>

      {/* Bolso da frente */}
      <svg viewBox="0 0 300 200" preserveAspectRatio="none" className="absolute inset-0 z-20 size-full" aria-hidden>
        <path d="M0 200 L0 18 L150 118 L300 18 L300 200 Z" fill="#f3e7d4" />
        <path d="M0 200 L150 100 L300 200 Z" fill="#efe0c8" />
        <path d="M0 18 L150 118 L300 18" fill="none" stroke="#d9c4a5" strokeWidth="1" />
      </svg>

      {/* Aba de cima (abre em 3D) */}
      <m.div
        className="preserve-3d absolute inset-x-0 top-0 h-[62%] origin-top"
        style={{ zIndex: abrindo ? 5 : 25 }}
        animate={{ rotateX: abrindo ? 180 : 0 }}
        transition={{ duration: 0.7, delay: abrindo ? 0.3 : 0, ease: EASE_IN_OUT }}
      >
        <svg viewBox="0 0 300 124" preserveAspectRatio="none" className="backface-hidden absolute inset-0 size-full" aria-hidden>
          <path d="M0 0 L300 0 L150 124 Z" fill="#f7ecdc" />
          <path d="M0 0 L150 124 L300 0" fill="none" stroke="#d9c4a5" strokeWidth="1" />
        </svg>
        <svg
          viewBox="0 0 300 124"
          preserveAspectRatio="none"
          className="backface-hidden absolute inset-0 size-full"
          style={{ transform: "rotateX(180deg)" }}
          aria-hidden
        >
          <path d="M0 0 L300 0 L150 124 Z" fill="#e3d0b3" />
        </svg>
      </m.div>

      <Selo quebrado={abrindo} />

      {!abrindo ? (
        <span className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-sm whitespace-nowrap text-muted motion-safe:animate-nudge">
          Toque no selo para abrir
        </span>
      ) : null}
    </button>
  );
}

function Paragrafos({ texto, cursor }: { texto: string; cursor?: boolean }) {
  const paragrafos = texto.split(/\n{2,}/);
  return (
    <div className="space-y-4">
      {paragrafos.map((p, i) => (
        <p key={i} className="whitespace-pre-line">
          {p}
          {cursor && i === paragrafos.length - 1 ? (
            <span className="ml-0.5 inline-block h-[1.1em] w-px translate-y-[0.2em] bg-brand-wine-800 motion-safe:animate-pulse" />
          ) : null}
        </p>
      ))}
    </div>
  );
}

function CartaAberta({ texto, saudacao, assinatura }: { texto: string; saudacao: string; assinatura: string }) {
  const { visivel, completo, pular } = useDigitacao(texto, { ativo: true, cps: 60 });

  return (
    <m.article
      initial={{ opacity: 0, y: 80, scale: 0.82 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ ...SPRING_SUAVE, stiffness: 90, opacity: { duration: 0.5 } }}
      className="paper-texture relative mx-auto w-full max-w-2xl origin-top rounded-sm px-6 py-10 text-brand-ink-900 shadow-lift sm:px-12 sm:py-14"
    >
      {/* Texto completo para leitores de tela; a animação fica escondida deles. */}
      <div className="sr-only">
        <p>{saudacao}</p>
        {texto.split(/\n{2,}/).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p>{assinatura}</p>
      </div>

      <div aria-hidden>
        <p className="font-hand text-3xl text-brand-wine-800">{saudacao}</p>
        {/* Duas camadas na mesma célula: a invisível reserva a altura final (sem layout shift). */}
        <div className="mt-5 grid font-display text-[1.125rem] leading-relaxed text-brand-ink-900 sm:text-[1.2rem]">
          <div className="invisible [grid-area:1/1]">
            <Paragrafos texto={texto} />
          </div>
          <div className="[grid-area:1/1]">
            <Paragrafos texto={visivel} cursor={!completo} />
          </div>
        </div>
        <m.p
          initial={false}
          animate={{ opacity: completo ? 1 : 0, y: completo ? 0 : 8 }}
          transition={{ duration: 0.8, ease: EASE_OUT_SOFT }}
          className="mt-10 text-right font-hand text-3xl text-brand-wine-800 sm:text-4xl"
        >
          {assinatura}
        </m.p>
      </div>

      <div className="sticky bottom-24 mt-6 flex min-h-11 justify-center md:bottom-6">
        {!completo ? (
          <Button variante="soft" tamanho="sm" onClick={pular}>
            <FastForward aria-hidden /> Mostrar tudo
          </Button>
        ) : null}
      </div>
    </m.article>
  );
}

export function LoveLetter({ numero, texto, saudacao = "Meu amor,", assinatura, ele }: Props) {
  const [fase, setFase] = useState<Fase>("fechada");

  function abrir() {
    vibrar([10, 30, 10]);
    if (prefereMenosMovimento()) {
      setFase("lendo");
      return;
    }
    setFase("abrindo");
    setTimeout(() => setFase("lendo"), 1700);
  }

  return (
    <Section id="carta" numero={numero} titulo="Uma carta pra você" subtitulo="escrita com o coração">
      <div className="flex min-h-[24rem] flex-col items-center justify-center">
        <AnimatePresence mode="wait" initial={false}>
          {fase === "lendo" ? (
            <CartaAberta
              key="aberta"
              texto={texto}
              saudacao={saudacao}
              assinatura={assinatura ?? `Com todo o meu amor, ${ele}`}
            />
          ) : (
            <m.div key="envelope" exit={{ opacity: 0, transition: { duration: 0.3 } }} className="w-full pt-24 pb-12">
              <Envelope fase={fase} aoAbrir={abrir} />
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </Section>
  );
}
