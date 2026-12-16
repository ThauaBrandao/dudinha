"use client";

import { useEffect, useRef } from "react";
import { m } from "motion/react";
import { X } from "lucide-react";
import type { LivroNaEstante } from "@/lib/estante";
import { travarRolagem } from "@/lib/scroll";
import { EASE_OUT_SOFT } from "@/lib/motion";

export function linhaDoLivro(l: LivroNaEstante): string {
  if (l.totalNoGrupo > 1) return `${l.grupo} · livro ${l.posicao} de ${l.totalNoGrupo}`;
  return l.edicao ? `${l.grupo} · ${l.edicao}` : l.grupo;
}

export function SeloExemplo() {
  return (
    <span className="mb-3 inline-block rounded-full border border-dashed border-[#b83a58] px-2 py-0.5 font-sans text-[0.62rem] tracking-[0.12em] text-[#b83a58] uppercase">
      texto de exemplo
    </span>
  );
}

/**
 * Destrava a rolagem só quando nenhum <dialog> ficou aberto. O evento "close" chega depois
 * (tarefa assíncrona): ao trocar o livro pela carta, o close do livro chega com a carta já aberta.
 */
export function liberarRolagem(saindo?: HTMLDialogElement | null) {
  const outro = Array.from(document.querySelectorAll("dialog[open]")).some((d) => d !== saindo);
  if (!outro) travarRolagem(false);
}

export function BotaoFechar({ aoFechar }: { aoFechar: () => void }) {
  return (
    <button
      type="button"
      aria-label="Fechar"
      onClick={aoFechar}
      className="absolute -top-3 -right-1 z-10 grid size-10 place-items-center rounded-full bg-surface text-text shadow-soft"
    >
      <X aria-hidden className="size-5" />
    </button>
  );
}

/** <dialog> nativo que abre quando `aberto` vira true; Esc, toque fora e o X fecham. */
export function useDialogo(aberto: boolean) {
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
  // Desmontou com o diálogo aberto: devolve a rolagem da página.
  useEffect(() => {
    const d = ref.current;
    return () => {
      if (d?.open) liberarRolagem(d);
    };
  }, []);
  return ref;
}

export function DialogoLivro({
  livro,
  lido,
  ele,
  aoFechar,
  aoVerCarta,
}: {
  livro: LivroNaEstante | null;
  lido: boolean;
  ele: string;
  aoFechar: () => void;
  aoVerCarta: (id: string) => void;
}) {
  const ref = useDialogo(livro !== null);

  return (
    <dialog
      ref={ref}
      aria-labelledby="livro-aberto-titulo"
      onClose={() => {
        liberarRolagem();
        aoFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto w-[min(46rem,calc(100vw-1.5rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-[rgb(20_11_26/0.6)] backdrop:backdrop-blur-[3px]"
    >
      {livro ? (
        <m.div
          key={livro.id}
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE_OUT_SOFT }}
          className="relative"
        >
          <BotaoFechar aoFechar={() => ref.current?.close()} />
          <div className="grid max-h-[calc(100dvh-2rem)] overflow-auto rounded-md bg-[#fbf6ee] text-[#2a1b22] shadow-lift sm:grid-cols-2">
            <div className="flex flex-col items-center justify-center gap-2.5 border-b border-[rgb(107_31_58/0.12)] px-6 py-8 text-center sm:min-h-96 sm:border-b-0 sm:px-9 sm:py-11 sm:shadow-[inset_-22px_0_26px_-22px_rgb(60_30_20/0.35)]">
              <p className="text-eyebrow font-medium text-[#8a6420] uppercase">{linhaDoLivro(livro)}</p>
              <h3 id="livro-aberto-titulo" className="text-[clamp(1.6rem,1.3rem+1.2vw,2.2rem)] leading-tight text-[#6b1f3a]">
                {livro.titulo}
              </h3>
              <svg viewBox="0 0 120 16" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden className="w-28 text-[#d4a657]">
                <path d="M2 8h44M74 8h44" />
                <path d="M60 2l6 6-6 6-6-6z" fill="currentColor" />
                <circle cx="50" cy="8" r="1.6" fill="currentColor" />
                <circle cx="70" cy="8" r="1.6" fill="currentColor" />
              </svg>
              <p className={lido ? "mt-1 text-sm font-medium text-[#2f7a5b]" : "mt-1 text-sm text-[#6e5560]"}>
                {lido ? "✓ Lido. A carta dele já foi aberta." : "Esperando por você. A carta dele ainda está lacrada."}
              </p>
              {/* Cores fixas, como o papel: no modo noite o botão soft ficaria escuro sobre o papel claro. */}
              <button
                type="button"
                onClick={() => aoVerCarta(livro.id)}
                className="mt-2 inline-flex min-h-11 items-center justify-center rounded-full bg-[#f6dbe2] px-4 text-sm font-medium text-[#6b1f3a] transition-[filter,transform] duration-200 hover:brightness-[0.97] active:scale-[0.97]"
              >
                {lido ? "Reler a carta deste livro" : "Ver a carta deste livro"}
              </button>
            </div>
            <div className="px-6 py-8 sm:min-h-96 sm:px-9 sm:py-11 sm:shadow-[inset_22px_0_26px_-22px_rgb(60_30_20/0.35)]">
              {livro.dedicatoria.exemplo ? <SeloExemplo /> : null}
              <p className="font-display text-[1.15rem] leading-relaxed italic first-letter:float-left first-letter:mt-1 first-letter:mr-1.5 first-letter:font-display first-letter:text-[2.6em] first-letter:leading-[0.9] first-letter:text-[#b83a58] first-letter:not-italic">
                {livro.dedicatoria.texto}
              </p>
              <p className="mt-5 text-right font-hand text-[1.75rem] leading-none text-[#6b1f3a]">{ele}</p>
            </div>
          </div>
        </m.div>
      ) : null}
    </dialog>
  );
}
