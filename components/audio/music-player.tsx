"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { Music2, Pause, Play, Volume1, Volume2, VolumeX } from "lucide-react";
import { useAudio } from "./audio-provider";
import { useExperiencia } from "@/components/experience-provider";
import { cn } from "@/lib/cn";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { vibrar } from "@/lib/haptics";

function Vinil({ girando }: { girando: boolean }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className="size-full motion-safe:animate-vinyl"
      style={{ animationPlayState: girando ? "running" : "paused" }}
    >
      <circle cx="32" cy="32" r="31" fill="#1c1218" />
      {[27, 24, 21, 18].map((r) => (
        <circle key={r} cx="32" cy="32" r={r} fill="none" stroke="#3a2a33" strokeWidth="0.8" />
      ))}
      <path d="M12 20a24 24 0 0 1 14-9" stroke="#ffffff33" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="32" r="11" fill="#e0607e" />
      <path
        d="M32 37.5c-2.6-2-6-4.4-6-7.6 0-2 1.6-3.4 3.3-3.4 1.2 0 2.1.7 2.7 1.7.6-1 1.5-1.7 2.8-1.7 1.8 0 3.2 1.5 3.1 3.5-.2 3.1-3.4 5.5-5.9 7.5Z"
        fill="#fbf6ee"
      />
      <circle cx="32" cy="32" r="1.4" fill="#1c1218" />
    </svg>
  );
}

export function MusicPlayer() {
  const { musica, status, tocando, volume, volumeControlavel, alternar, setVolume } = useAudio();
  const { aberto: presenteAberto } = useExperiencia();
  const [painel, setPainel] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const painelId = useId();

  useEffect(() => {
    if (!painel) return;
    const fora = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setPainel(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setPainel(false);
    document.addEventListener("pointerdown", fora);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", fora);
      document.removeEventListener("keydown", esc);
    };
  }, [painel]);

  if (!musica || status === "indisponivel" || !presenteAberto) return null;

  const erro = status === "erro";
  const IconeVolume = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2;
  const legendaStatus = erro
    ? "Música indisponível no momento."
    : status === "carregando"
      ? "Carregando a música…"
      : tocando
        ? "Tocando agora"
        : "Pausada";

  return (
    <div
      ref={raiz}
      className="fixed right-3 bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] z-40 flex flex-col items-end gap-3 md:right-6 md:bottom-6"
    >
      <AnimatePresence>
        {painel ? (
          <m.div
            id={painelId}
            role="group"
            aria-label="Controles da música"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE_OUT_SOFT }}
            className="glass w-72 origin-bottom-right rounded-lg p-4 shadow-lift ring-1 ring-line"
          >
            <p className="text-eyebrow uppercase text-gold-text">Nossa trilha</p>
            <p className="mt-1 font-display text-lg leading-tight text-strong">{musica.titulo}</p>
            {musica.artista ? <p className="text-sm text-muted">{musica.artista}</p> : null}
            <p className="mt-2 text-sm text-muted" aria-live="polite">
              {legendaStatus}
            </p>
            {!erro ? (
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={alternar}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-soft transition-transform active:scale-95"
                  aria-label={tocando ? "Pausar música" : "Tocar música"}
                >
                  {tocando ? <Pause className="size-5" /> : <Play className="size-5 translate-x-px" />}
                </button>
                {volumeControlavel ? (
                  <label className="flex flex-1 items-center gap-2">
                    <IconeVolume className="size-5 shrink-0 text-muted" aria-hidden />
                    <span className="sr-only">Volume</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={Math.round(volume * 100)}
                      onChange={(e) => setVolume(Number(e.target.value) / 100)}
                      className="h-11 w-full cursor-pointer accent-[var(--accent)]"
                      aria-valuetext={`${Math.round(volume * 100)}%`}
                    />
                  </label>
                ) : (
                  <p className="text-xs text-muted">Use os botões de volume do celular.</p>
                )}
              </div>
            ) : null}
          </m.div>
        ) : null}
      </AnimatePresence>

      <div className="glass flex items-center gap-1 rounded-full p-1.5 shadow-lift ring-1 ring-line">
        <button
          type="button"
          onClick={() => setPainel((v) => !v)}
          aria-expanded={painel}
          aria-controls={painelId}
          aria-label="Abrir controles da música"
          className="flex size-11 items-center justify-center rounded-full text-strong transition-colors hover:bg-surface-soft"
        >
          <Music2 className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            if (erro) return setPainel(true);
            vibrar(8);
            alternar();
          }}
          aria-label={erro ? "Música indisponível" : tocando ? "Pausar música" : "Tocar música"}
          aria-pressed={tocando}
          className={cn(
            "relative size-12 rounded-full transition-[transform,opacity] active:scale-95",
            erro && "opacity-50 grayscale",
          )}
        >
          <Vinil girando={tocando} />
          {!tocando && !erro ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-6 items-center justify-center rounded-full bg-paper/95 text-brand-ink-900">
                <Play className="size-3.5 translate-x-px" />
              </span>
            </span>
          ) : null}
        </button>
      </div>
    </div>
  );
}
