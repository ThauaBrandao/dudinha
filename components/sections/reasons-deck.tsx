"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, m, type PanInfo, type Variants } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { HeartIcon } from "@/components/ui/heart-icon";
import { deckReducer, estadoInicialDeck } from "@/lib/deck";
import { explosaoDeCoracoes } from "@/lib/confete";
import { vibrar } from "@/lib/haptics";
import { EASE_OUT_SOFT, SPRING_SUAVE } from "@/lib/motion";
import { cn } from "@/lib/cn";

type Props = { motivos: string[]; numero: number };

const VOO: Variants = {
  saida: (d: number) => ({
    x: d * 420,
    rotate: d * 18,
    opacity: 0,
    transition: { duration: 0.45, ease: [...EASE_OUT_SOFT] },
  }),
};

const CARTA = "w-[min(19rem,80vw)] aspect-[3/4]";

function Verso({ n }: { n: number }) {
  return (
    <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-center rounded-lg bg-brand-wine-800 p-4 text-brand-gold-400 shadow-lift">
      <div className="absolute inset-3 rounded-[16px] border border-brand-gold-400/50" />
      <div
        className="absolute inset-6 rounded-[12px] opacity-[0.12]"
        style={{
          backgroundImage: "radial-gradient(circle, #d4a657 1.2px, transparent 1.4px)",
          backgroundSize: "14px 14px",
        }}
      />
      <HeartIcon className="relative size-16 text-brand-rose-500" />
      <p className="relative mt-4 font-hand text-3xl">Motivo nº {n}</p>
      <p className="relative mt-1 text-xs tracking-[0.2em] text-brand-cream-100/75 uppercase">toque para virar</p>
    </div>
  );
}

function Frente({ texto, n, total }: { texto: string; n: number; total: number }) {
  const longo = texto.length > 70;
  return (
    <div
      className="backface-hidden paper-texture absolute inset-0 flex flex-col rounded-lg p-6 text-brand-ink-900 shadow-lift"
      style={{ transform: "rotateY(180deg)" }}
    >
      <p className="text-eyebrow font-medium text-[#8a6420] uppercase">
        Motivo {n} de {total}
      </p>
      <div className="flex flex-1 items-center">
        <p
          className={cn(
            "font-display leading-snug text-brand-wine-800",
            longo ? "text-xl" : "text-[1.6rem]",
          )}
        >
          {texto}
        </p>
      </div>
      <HeartIcon className="size-6 self-end text-brand-rose-500" />
    </div>
  );
}

export function ReasonsDeck({ motivos, numero }: Props) {
  const [s, despachar] = useReducer(deckReducer, motivos.length, estadoInicialDeck);
  const [direcao, setDirecao] = useState(1);
  const comemorou = useRef(false);
  const arrastou = useRef(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const atual = motivos[s.indice] ?? "";

  useEffect(() => {
    if (s.fim && !comemorou.current) {
      comemorou.current = true;
      const r = fimRef.current?.getBoundingClientRect();
      void explosaoDeCoracoes(
        r ? { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight } : undefined,
      );
      vibrar([20, 40, 20, 40, 60]);
    }
    if (!s.fim) comemorou.current = false;
  }, [s.fim]);

  function avancar(dir = 1) {
    setDirecao(dir);
    vibrar(s.virada ? 6 : 12);
    despachar({ tipo: "avancar" });
  }

  function aoSoltar(_: unknown, info: PanInfo) {
    if (Math.abs(info.offset.x) > 90 || Math.abs(info.velocity.x) > 500) {
      avancar(info.offset.x >= 0 ? 1 : -1);
    }
  }

  const restantes = Math.max(0, s.total - s.indice - 1);

  return (
    <Section id="motivos" numero={numero} titulo="Motivos pelos quais eu te amo" subtitulo="um de cada vez">
      <div className="flex flex-col items-center">
        <div className={cn("perspective relative", CARTA)}>
          {/* Cartas que esperam embaixo */}
          {!s.fim
            ? Array.from({ length: Math.min(2, restantes) }, (_, k) => (
                <div
                  key={`pilha-${k}`}
                  aria-hidden
                  className="absolute inset-0 rounded-lg bg-brand-wine-800 shadow-soft ring-1 ring-brand-gold-400/30"
                  style={{ transform: `translateY(${(k + 1) * 8}px) rotate(${k === 0 ? 3 : -3}deg) scale(${1 - (k + 1) * 0.03})` }}
                />
              ))
            : null}

          <AnimatePresence custom={direcao} initial={false}>
            {!s.fim ? (
              <m.button
                key={s.indice}
                type="button"
                custom={direcao}
                onPointerDown={() => (arrastou.current = false)}
                onDragStart={() => (arrastou.current = true)}
                onClick={() => !arrastou.current && avancar(1)}
                drag="x"
                dragSnapToOrigin
                dragElastic={0.6}
                onDragEnd={aoSoltar}
                whileTap={{ scale: 0.98 }}
                initial={{ scale: 0.94, y: 10, opacity: 0.6 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                variants={VOO}
                exit="saida"
                transition={SPRING_SUAVE}
                className="absolute inset-0 touch-pan-y rounded-lg text-left"
                aria-label={
                  s.virada ? `Próximo motivo (${s.indice + 1} de ${s.total})` : `Virar o motivo ${s.indice + 1} de ${s.total}`
                }
              >
                <m.div
                  className="preserve-3d relative size-full"
                  initial={false}
                  animate={{ rotateY: s.virada ? 180 : 0 }}
                  transition={SPRING_SUAVE}
                >
                  <Verso n={s.indice + 1} />
                  <Frente texto={atual} n={s.indice + 1} total={s.total} />
                </m.div>
              </m.button>
            ) : (
              <m.div
                key="fim"
                ref={fimRef}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING_SUAVE}
                className="paper-texture absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-lg p-6 text-center text-brand-ink-900 shadow-lift"
              >
                <HeartIcon className="size-12 text-brand-rose-500 motion-safe:animate-pulse-soft" />
                <p className="font-display text-2xl leading-snug text-brand-wine-800">
                  E ainda faltam infinitos motivos <span aria-hidden>♾️</span>
                </p>
                <p className="font-hand text-2xl text-[#8a6420]">{s.total} de ∞</p>
              </m.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-10 flex min-h-12 flex-col items-center gap-2" aria-live="polite">
          {s.fim ? (
            <Button variante="soft" onClick={() => despachar({ tipo: "reiniciar" })}>
              <RotateCcw aria-hidden /> Ver os motivos de novo
            </Button>
          ) : (
            <>
              <p className="tabular font-hand text-2xl text-muted">
                Motivo {s.indice + 1} de {s.total}
              </p>
              <p className="sr-only">{s.virada ? atual : ""}</p>
              <p className="text-sm text-muted">
                {s.virada ? "Toque ou deslize para o próximo" : "Toque ou deslize para virar"}
              </p>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}
