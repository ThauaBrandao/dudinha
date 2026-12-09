"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import {
  AnimatePresence,
  animate,
  m,
  useAnimationControls,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from "motion/react";
import { Button } from "@/components/ui/button";
import { FloatingHearts } from "@/components/effects/floating-hearts";
import { useAudio } from "@/components/audio/audio-provider";
import { useExperiencia } from "@/components/experience-provider";
import { conferirResposta } from "@/lib/hash";
import { gravarJSON, lerJSON } from "@/lib/storage";
import { prefereMenosMovimento, travarRolagem } from "@/lib/scroll";
import { vibrar } from "@/lib/haptics";
import { EASE_IN_OUT, EASE_OUT_SOFT, SPRING_SUAVE } from "@/lib/motion";
import { cn } from "@/lib/cn";

type Senha = { ativa: boolean; pergunta: string; dica?: string; respostaHash: string };
type Props = { ela: string; senha: Senha };
type Fase = "fechado" | "pergunta" | "abrindo" | "revelando" | "fim";

const CHAVE_ABERTO = "aberto";

function CaixaPresente({ abrindo }: { abrindo: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className="size-full overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="gg-corpo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E0607E" />
          <stop offset="1" stopColor="#B83A58" />
        </linearGradient>
        <linearGradient id="gg-tampa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C9476A" />
          <stop offset="1" stopColor="#A3324F" />
        </linearGradient>
      </defs>
      <ellipse cx="100" cy="186" rx="70" ry="8" fill="#6B1F3A" opacity="0.14" />

      {/* Corações que escapam da caixa */}
      {[-34, 0, 30].map((dx, i) => (
        <m.path
          key={dx}
          d="M16.2 28.1C10.4 23.6 2.3 17.9 2.1 10.3 1.9 5.4 5.6 2 9.6 2.2c2.9.1 5 1.9 6.5 4.3 1.6-2.6 3.8-4.4 6.8-4.4 4.2 0 7.3 3.6 7 8.3-.4 7.4-8.2 13.1-13.7 17.7Z"
          fill={i === 1 ? "#E0607E" : "#D4A657"}
          initial={{ opacity: 0, x: 84 + dx, y: 110, scale: 0.6 }}
          animate={abrindo ? { opacity: [0, 1, 0], y: [110, 10 - i * 12, -40], scale: 1 } : undefined}
          transition={{ duration: 1.3, delay: 0.25 + i * 0.12, ease: EASE_OUT_SOFT }}
        />
      ))}

      <rect x="40" y="96" width="120" height="84" rx="8" fill="url(#gg-corpo)" />
      <rect x="40" y="96" width="120" height="10" fill="#6B1F3A" opacity="0.18" />
      <rect x="92" y="96" width="16" height="84" fill="#D4A657" />

      <m.g
        style={{ originX: "30%", originY: "100%" }}
        animate={abrindo ? { y: -78, x: -18, rotate: -24 } : { y: 0, x: 0, rotate: 0 }}
        transition={SPRING_SUAVE}
      >
        <rect x="32" y="72" width="136" height="28" rx="7" fill="url(#gg-tampa)" />
        <rect x="92" y="72" width="16" height="28" fill="#E3B86B" />
        <path d="M100 72c-8-16-30-22-34-10-3 10 18 12 34 10Z" fill="#D4A657" />
        <path d="M100 72c8-16 30-22 34-10 3 10-18 12-34 10Z" fill="#C9984A" />
        <circle cx="100" cy="70" r="6" fill="#E3B86B" />
      </m.g>
    </svg>
  );
}

export function GiftGate({ ela, senha }: Props) {
  const { iniciar } = useAudio();
  const { marcarAberto } = useExperiencia();
  const [fase, setFase] = useState<Fase>("fechado");
  const [voltou, setVoltou] = useState(false);
  const [resposta, setResposta] = useState("");
  const [erros, setErros] = useState(0);
  const [mensagemErro, setMensagemErro] = useState("");
  const tituloId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const caixaRef = useRef<HTMLButtonElement>(null);
  const formControles = useAnimationControls();

  // Reveal circular: um "buraco" que cresce a partir da caixa.
  const raio = useMotionValue(0);
  const borda = useTransform(raio, (r) => r + 1.5);
  const centroX = useMotionValue(50);
  const centroY = useMotionValue(50);
  const mascara = useMotionTemplate`radial-gradient(circle at ${centroX}% ${centroY}%, transparent ${raio}px, #000 ${borda}px)`;

  useEffect(() => {
    setVoltou(lerJSON(CHAVE_ABERTO, false));
    travarRolagem(true);
    const conteudo = document.getElementById("conteudo");
    conteudo?.setAttribute("inert", "");
    return () => {
      travarRolagem(false);
      conteudo?.removeAttribute("inert");
    };
  }, []);

  useEffect(() => {
    if (fase === "pergunta") inputRef.current?.focus({ preventScroll: true });
  }, [fase]);

  const precisaSenha = senha.ativa && !voltou;
  const respostaNumerica = /DDMM|\d{8}|data/i.test(senha.pergunta);

  function finalizar() {
    setFase("fim");
    travarRolagem(false);
    document.getElementById("conteudo")?.removeAttribute("inert");
    window.scrollTo(0, 0);
    marcarAberto();
  }

  function abrir() {
    // Tudo aqui roda dentro do gesto: é o que libera o áudio no celular.
    iniciar();
    vibrar([12, 40, 18]);
    gravarJSON(CHAVE_ABERTO, true);
    setFase("abrindo");
    setMensagemErro("");

    if (prefereMenosMovimento()) {
      setTimeout(finalizar, 350);
      return;
    }

    const r = caixaRef.current?.getBoundingClientRect();
    if (r) {
      centroX.set(((r.left + r.width / 2) / window.innerWidth) * 100);
      centroY.set(((r.top + r.height / 2) / window.innerHeight) * 100);
    }
    const diagonal = Math.hypot(window.innerWidth, window.innerHeight);
    setTimeout(() => {
      setFase("revelando");
      animate(raio, diagonal * 1.1, { duration: 1.2, ease: EASE_IN_OUT, onComplete: finalizar });
    }, 900);
  }

  function tocarCaixa() {
    if (fase !== "fechado" && fase !== "pergunta") return;
    if (precisaSenha) {
      setFase("pergunta");
      vibrar(8);
      return;
    }
    abrir();
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    if (conferirResposta(resposta, senha.respostaHash)) {
      abrir();
      return;
    }
    const total = erros + 1;
    setErros(total);
    setMensagemErro("Hmm, não é essa… tenta de novo 😏");
    vibrar([30, 50, 30]);
    formControles.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.45 } });
  }

  if (fase === "fim") return null;

  const escondendoTextos = fase === "revelando";

  return (
    <m.div
      id="presente"
      role="dialog"
      aria-modal="true"
      aria-labelledby={tituloId}
      className="fixed inset-0 z-50 overflow-y-auto overscroll-contain bg-bg"
      style={
        fase === "revelando" ? { maskImage: mascara, WebkitMaskImage: mascara } : undefined
      }
      animate={fase === "abrindo" && prefereMenosMovimento() ? { opacity: 0 } : undefined}
    >
      {/* Fundo: gradiente suave (estático: uma camada de tela inteira se movendo
          seria redesenhada a cada quadro só para um efeito quase imperceptível) + corações */}
      <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(80% 70% at 10% 10%, #f9d5dd 0%, transparent 70%), radial-gradient(70% 60% at 90% 80%, #f3dcc0 0%, transparent 70%), radial-gradient(60% 60% at 70% -10%, #f7c3cf 0%, transparent 70%)",
            opacity: "var(--blob-opacity)",
          }}
        />
        <FloatingHearts quantidade={14} />
      </div>

      <div className="relative mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 py-12 text-center">
        {/* Entrada em CSS: aparece na primeira pintura, sem esperar a hidratação (LCP). */}
        <div className={cn("transition-opacity duration-500", escondendoTextos && "opacity-0")}>
          <p className="animate-fade-up font-hand text-hand text-accent">
            <span className="inline-block -rotate-2">Para {ela}</span>
          </p>
          <h1 id={tituloId} className="mt-2 animate-rise text-h1 font-medium">
            Tenho uma surpresa pra você
          </h1>
        </div>

        <m.button
          ref={caixaRef}
          type="button"
          onClick={tocarCaixa}
          aria-label={precisaSenha && fase === "fechado" ? "Tocar no presente" : "Abrir o presente"}
          aria-describedby={`${tituloId}-instrucao`}
          className={cn(
            "relative mt-8 aspect-square rounded-full transition-[width] duration-500 ease-out-soft",
            fase === "pergunta" ? "w-36" : "w-52 sm:w-60",
          )}
          whileHover={fase === "fechado" ? { rotate: [0, -3, 3, -2, 0], transition: { duration: 0.6 } } : undefined}
          whileTap={{ scale: 0.95 }}
        >
          {/* Entrada em CSS num invólucro: aparece sem esperar o JS, e não briga com o scale do toque. */}
          <span className="block size-full animate-pop-in">
            <CaixaPresente abrindo={fase === "abrindo" || fase === "revelando"} />
          </span>
        </m.button>

        <AnimatePresence mode="wait" initial={false}>
          {fase === "pergunta" ? (
            <m.form
              key="pergunta"
              onSubmit={enviar}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.45, ease: EASE_OUT_SOFT }}
              className="mt-6 w-full"
            >
              <m.div
                animate={formControles}
                className="glass rounded-lg p-5 text-left shadow-lift ring-1 ring-line"
              >
                <p id={`${tituloId}-instrucao`} className="text-sm text-muted">
                  Antes, uma perguntinha só nossa:
                </p>
                <label htmlFor="gg-resposta" className="mt-1 block font-display text-lg leading-snug text-strong">
                  {senha.pergunta}
                </label>
                <input
                  ref={inputRef}
                  id="gg-resposta"
                  name="resposta"
                  value={resposta}
                  onChange={(e) => {
                    setResposta(e.target.value);
                    if (mensagemErro) setMensagemErro("");
                  }}
                  inputMode={respostaNumerica ? "numeric" : "text"}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  aria-invalid={Boolean(mensagemErro)}
                  aria-describedby="gg-feedback"
                  className="mt-3 block h-12 w-full rounded-md border border-line bg-surface px-4 text-lg tracking-wide text-text outline-none transition-shadow placeholder:text-muted/70 focus:ring-3 focus:ring-heart/40"
                  placeholder={respostaNumerica ? "DDMMAAAA" : "Sua resposta"}
                />
                <p id="gg-feedback" aria-live="polite" className="mt-2 min-h-6 text-sm text-error">
                  {mensagemErro}
                  {erros >= 2 && senha.dica ? (
                    <span className="mt-1 block text-muted">Dica: {senha.dica}</span>
                  ) : null}
                </p>
                <Button type="submit" tamanho="lg" className="mt-2 w-full" disabled={!resposta.trim()}>
                  Abrir o presente
                </Button>
              </m.div>
            </m.form>
          ) : (
            <m.p
              key="instrucao"
              id={`${tituloId}-instrucao`}
              initial={{ opacity: 0 }}
              animate={{ opacity: fase === "fechado" ? 1 : 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: fase === "fechado" ? 0.6 : 0 }}
              className="mt-6 flex flex-col items-center gap-1 text-muted"
            >
              {voltou ? <span className="font-hand text-2xl text-accent">Bem-vinda de volta 💗</span> : null}
              <span className="motion-safe:animate-nudge">Toque no presente</span>
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </m.div>
  );
}
