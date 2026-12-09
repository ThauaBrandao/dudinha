"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { ROTULOS, type SecaoId } from "@/content/secoes";
import { useExperiencia } from "@/components/experience-provider";
import { useAudio } from "@/components/audio/audio-provider";
import { ICONES } from "./icones";
import { ThemeToggle } from "./theme-toggle";
import { useProgressoPagina, useSecaoAtiva } from "./use-secao-ativa";
import { romano } from "@/lib/romano";
import { rolarPara, travarRolagem } from "@/lib/scroll";
import { vibrar } from "@/lib/haptics";
import { cn } from "@/lib/cn";

/** Rótulo curto: "Cap. II · Memórias" (capa e fim sem número). */
function rotuloCapitulo(ids: SecaoId[], id: SecaoId) {
  const n = ids.indexOf(id);
  if (id === "capa" || id === "fim" || n <= 0) return ROTULOS[id];
  return `Cap. ${romano(n)} · ${ROTULOS[id]}`;
}

function PontosLaterais({ ids, ativa }: { ids: SecaoId[]; ativa: string }) {
  return (
    <nav aria-label="Capítulos" className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 md:block">
      <ol className="flex flex-col items-end">
        {ids.map((id) => {
          const atual = id === ativa;
          return (
            <li key={id}>
              <button
                type="button"
                onClick={() => rolarPara(id)}
                aria-current={atual ? "true" : undefined}
                aria-label={rotuloCapitulo(ids, id)}
                className="group flex h-9 min-w-11 items-center justify-end gap-3 pr-2"
              >
                <span
                  className={cn(
                    "glass pointer-events-none rounded-full px-3 py-1 text-xs whitespace-nowrap text-strong opacity-0 shadow-soft ring-1 ring-line transition-opacity duration-200",
                    "group-hover:opacity-100 group-focus-visible:opacity-100",
                  )}
                >
                  {rotuloCapitulo(ids, id)}
                </span>
                <span
                  className={cn(
                    "block w-2 rounded-full transition-all duration-300 ease-out-soft",
                    atual ? "h-6 bg-accent" : "h-2 bg-muted/40 group-hover:bg-muted",
                  )}
                />
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Sumario({
  ids,
  ativa,
  aberto,
  fechar,
}: {
  ids: SecaoId[];
  ativa: string;
  aberto: boolean;
  fechar: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberto && !d.open) {
      d.showModal();
      travarRolagem(true);
    } else if (!aberto && d.open) {
      d.close();
    }
  }, [aberto]);

  function irPara(id: SecaoId) {
    vibrar(6);
    fechar();
    travarRolagem(false);
    // Espera o diálogo fechar para rolar.
    setTimeout(() => rolarPara(id), 60);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="sumario-titulo"
      onClose={() => {
        travarRolagem(false);
        fechar();
      }}
      onClick={(e) => e.target === ref.current && fechar()}
      className="sheet mx-auto mt-auto mb-0 max-h-[85dvh] w-full max-w-lg rounded-t-lg bg-surface p-0 text-text shadow-lift"
    >
      <div className="px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]">
        <div aria-hidden className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        <div className="flex items-center justify-between">
          <h2 id="sumario-titulo" className="text-h2 font-medium">
            Capítulos
          </h2>
          <button
            type="button"
            onClick={fechar}
            aria-label="Fechar capítulos"
            className="flex size-11 items-center justify-center rounded-full text-muted hover:bg-surface-soft"
          >
            <X className="size-5" />
          </button>
        </div>
        <ol className="mt-2 divide-y divide-line">
          {ids.map((id, i) => {
            const Icone = ICONES[id];
            const atual = id === ativa;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => irPara(id)}
                  aria-current={atual ? "true" : undefined}
                  className={cn(
                    "flex min-h-14 w-full items-center gap-4 rounded-md px-2 text-left transition-colors hover:bg-surface-soft/60",
                    atual && "text-accent",
                  )}
                >
                  <span className="w-8 text-right font-display text-sm text-gold-text">
                    {id === "capa" || id === "fim" ? "" : romano(i)}
                  </span>
                  <Icone className="size-5 shrink-0" aria-hidden />
                  <span className={cn("flex-1", atual ? "font-semibold" : "text-text")}>{ROTULOS[id]}</span>
                  {atual ? <span className="font-hand text-lg text-accent">você está aqui</span> : null}
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </dialog>
  );
}

export function Navegacao({ ids }: { ids: SecaoId[] }) {
  const { aberto } = useExperiencia();
  const { status } = useAudio();
  const ativa = useSecaoAtiva(ids) as SecaoId;
  const progresso = useProgressoPagina();
  const [sumario, setSumario] = useState(false);
  const temPlayer = status !== "indisponivel";

  if (!aberto) return null;

  return (
    <>
      <PontosLaterais ids={ids} ativa={ativa} />

      {/* Modo noite no desktop */}
      <div className="glass fixed top-4 right-4 z-30 hidden rounded-full shadow-soft ring-1 ring-line md:block">
        <ThemeToggle />
      </div>

      {/* Barra inferior no celular */}
      <nav
        aria-label="Capítulos"
        className={cn(
          "glass fixed bottom-[calc(env(safe-area-inset-bottom)+0.75rem)] left-3 z-30 flex h-[3.75rem] items-center gap-1 overflow-hidden rounded-full p-1.5 shadow-lift ring-1 ring-line md:hidden",
          temPlayer ? "right-[8.25rem]" : "right-3",
        )}
      >
        <button
          type="button"
          onClick={() => setSumario(true)}
          aria-haspopup="dialog"
          aria-label="Abrir capítulos"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface-soft text-strong"
        >
          <BookOpen className="size-5" />
        </button>
        <button
          type="button"
          onClick={() => setSumario(true)}
          className="min-h-11 min-w-0 flex-1 truncate px-2 text-left text-sm font-medium text-strong"
          aria-hidden
          tabIndex={-1}
        >
          {rotuloCapitulo(ids, ativa)}
        </button>
        <ThemeToggle className="shrink-0" />
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-[3px] origin-left bg-accent/70"
          style={{ width: "100%", transform: `scaleX(${progresso})` }}
        />
      </nav>

      <Sumario ids={ids} ativa={ativa} aberto={sumario} fechar={() => setSumario(false)} />
    </>
  );
}
