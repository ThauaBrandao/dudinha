"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, animate, m, useTransform, type Variants } from "motion/react";
import { RotateCcw } from "lucide-react";
import { Section } from "@/components/ui/section";
import { Button } from "@/components/ui/button";
import { HeartIcon } from "@/components/ui/heart-icon";
import { deckReducer, estadoInicialDeck } from "@/lib/deck";
import { useArrastar } from "@/lib/use-arrastar";
import { explosaoDeCoracoes } from "@/lib/confete";
import { vibrar } from "@/lib/haptics";
import { EASE_OUT_SOFT, SPRING_SUAVE } from "@/lib/motion";
import { cn } from "@/lib/cn";

/** `picante`: a carta sai vermelha (verso e frente). */
type Motivo = { texto: string; picante?: boolean };
type Props = { motivos: Motivo[]; numero: number };

const FUNDO_PICANTE =
  "radial-gradient(120% 80% at 15% 0%, #e5383b 0%, transparent 55%), linear-gradient(160deg, #c1121f 0%, #8f0a14 100%)";

const VOO: Variants = {
  saida: (d: number) => ({
    x: d * 420,
    rotate: d * 18,
    opacity: 0,
    transition: { duration: 0.45, ease: [...EASE_OUT_SOFT] },
  }),
};

const CARTA = "w-[min(19rem,80vw)] aspect-[3/4]";

function Verso({ n, escondido, picante }: { n: number; escondido: boolean; picante: boolean }) {
  return (
    <div
      aria-hidden={escondido || undefined}
      className={cn(
        "shadow-lift absolute inset-0 flex flex-col items-center justify-center rounded-lg p-4 backface-hidden",
        picante ? "text-brand-cream-100" : "bg-brand-wine-800 text-brand-gold-400",
      )}
      style={picante ? { backgroundImage: FUNDO_PICANTE } : undefined}
    >
      <div
        className={cn(
          "absolute inset-3 rounded-[16px] border",
          picante ? "border-brand-cream-100/40" : "border-brand-gold-400/50",
        )}
      />
      <div
        className="absolute inset-6 rounded-[12px] opacity-[0.12]"
        style={{
          backgroundImage: "radial-gradient(circle, #d4a657 1.2px, transparent 1.4px)",
          backgroundSize: "14px 14px",
        }}
      />
      <HeartIcon
        className={cn("relative size-16", picante ? "text-brand-cream-100" : "text-brand-rose-500")}
      />
      <p className="font-hand relative mt-4 text-3xl">Motivo nº {n}</p>
      <p className="text-brand-cream-100/75 relative mt-1 text-xs tracking-[0.2em] uppercase">
        toque para virar
      </p>
    </div>
  );
}

function Frente({
  texto,
  n,
  total,
  escondido,
  picante,
}: {
  texto: string;
  n: number;
  total: number;
  escondido: boolean;
  picante: boolean;
}) {
  const longo = texto.length > 70;
  return (
    <div
      aria-hidden={escondido || undefined}
      className={cn(
        "shadow-lift absolute inset-0 flex flex-col rounded-lg p-6 backface-hidden",
        picante ? "text-brand-cream-100" : "paper-texture text-brand-ink-900",
      )}
      style={{
        transform: "rotateY(180deg)",
        ...(picante ? { backgroundImage: FUNDO_PICANTE } : {}),
      }}
    >
      <p
        className={cn(
          "text-eyebrow font-medium uppercase",
          picante ? "text-brand-cream-100/80" : "text-[#8a6420]",
        )}
      >
        Motivo {n} de {total}
      </p>
      <div className="flex flex-1 items-center">
        <p
          className={cn(
            "font-display leading-snug",
            picante ? "text-brand-cream-100" : "text-brand-wine-800",
            longo ? "text-xl" : "text-[1.6rem]",
          )}
        >
          {texto}
        </p>
      </div>
      <HeartIcon
        className={cn(
          "size-6 self-end",
          picante ? "text-brand-cream-100/90" : "text-brand-rose-500",
        )}
      />
      <span className="sr-only">Toque para ver o próximo.</span>
    </div>
  );
}

type CartaProps = {
  indice: number;
  total: number;
  texto: string;
  picante: boolean;
  virada: boolean;
  direcao: number;
  avancar: (dir: number) => void;
};

function CartaMotivo({ indice, total, texto, picante, virada, direcao, avancar }: CartaProps) {
  const { x, arrastou, handlers } = useArrastar({
    eixo: "x",
    aoSoltar: ({ dx, vx }) => {
      const passou = Math.abs(dx) > 90 || Math.abs(vx) > 600;
      if (passou) avancar(dx >= 0 ? 1 : -1);
      // Só a carta virada sai voando; a fechada vira e volta ao centro.
      if (!passou || !virada) animate(x, 0, { type: "spring", stiffness: 300, damping: 26 });
    },
  });
  const rotate = useTransform(x, [-220, 220], [-14, 14]);

  return (
    <m.button
      type="button"
      custom={direcao}
      {...handlers}
      onClick={() => !arrastou.current && avancar(1)}
      style={{ x, rotate }}
      whileTap={{ scale: 0.98 }}
      initial={{ scale: 0.94, y: 10, opacity: 0.6 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      variants={VOO}
      exit="saida"
      transition={SPRING_SUAVE}
      className="absolute inset-0 touch-pan-y rounded-lg text-left select-none"
    >
      <m.div
        className="preserve-3d relative size-full"
        initial={false}
        animate={{ rotateY: virada ? 180 : 0 }}
        transition={SPRING_SUAVE}
      >
        {/* Sem aria-label: o nome do botão é o texto da face que está à mostra. */}
        <Verso n={indice + 1} escondido={virada} picante={picante} />
        <Frente texto={texto} n={indice + 1} total={total} escondido={!virada} picante={picante} />
      </m.div>
    </m.button>
  );
}

export function ReasonsDeck({ motivos, numero }: Props) {
  const [s, despachar] = useReducer(deckReducer, motivos.length, estadoInicialDeck);
  const [direcao, setDirecao] = useState(1);
  const comemorou = useRef(false);
  const fimRef = useRef<HTMLDivElement>(null);
  const atual = motivos[s.indice];
  const textoAtual = atual?.texto ?? "";

  useEffect(() => {
    if (s.fim && !comemorou.current) {
      comemorou.current = true;
      const r = fimRef.current?.getBoundingClientRect();
      void explosaoDeCoracoes(
        r
          ? {
              x: (r.left + r.width / 2) / window.innerWidth,
              y: (r.top + r.height / 2) / window.innerHeight,
            }
          : undefined,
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

  const restantes = Math.max(0, s.total - s.indice - 1);

  return (
    <Section
      id="motivos"
      numero={numero}
      titulo="Motivos pelos quais eu te amo"
      subtitulo="e coisas que eu amo em você"
    >
      <div className="flex flex-col items-center">
        <div className={cn("perspective relative", CARTA)}>
          {/* Cartas que esperam embaixo */}
          {!s.fim
            ? Array.from({ length: Math.min(2, restantes) }, (_, k) => (
                <div
                  key={`pilha-${k}`}
                  aria-hidden
                  className="bg-brand-wine-800 shadow-soft ring-brand-gold-400/30 absolute inset-0 rounded-lg ring-1"
                  style={{
                    transform: `translateY(${(k + 1) * 8}px) rotate(${k === 0 ? 3 : -3}deg) scale(${1 - (k + 1) * 0.03})`,
                  }}
                />
              ))
            : null}

          <AnimatePresence custom={direcao} initial={false}>
            {!s.fim ? (
              <CartaMotivo
                key={s.indice}
                indice={s.indice}
                total={s.total}
                texto={textoAtual}
                picante={Boolean(atual?.picante)}
                virada={s.virada}
                direcao={direcao}
                avancar={avancar}
              />
            ) : (
              <m.div
                key="fim"
                ref={fimRef}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={SPRING_SUAVE}
                className="paper-texture text-brand-ink-900 shadow-lift absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-lg p-6 text-center"
              >
                <HeartIcon className="text-brand-rose-500 motion-safe:animate-pulse-soft size-12" />
                <p className="font-display text-brand-wine-800 text-2xl leading-snug">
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
              <p className="tabular font-hand text-muted text-2xl">
                Motivo {s.indice + 1} de {s.total}
              </p>
              <p className="sr-only">{s.virada ? textoAtual : ""}</p>
              <p className="text-muted text-sm">
                {s.virada ? "Toque ou deslize para o próximo" : "Toque ou deslize para virar"}
              </p>
            </>
          )}
        </div>
      </div>
    </Section>
  );
}
