"use client";

import { useRef, useState } from "react";
import type { Vale } from "@/content/schema";
import { Button } from "@/components/ui/button";
import { BotaoFechar, liberarRolagem, useDialogo } from "@/components/sections/estante/dialogo-livro";
import { Bilhete } from "./bilhete";
import { VersoDoVale } from "./monte-de-papeis";
import { Raspadinha } from "./raspadinha";
import { explosaoDeCoracoes } from "@/lib/confete";
import { vibrar } from "@/lib/haptics";
import { prefereMenosMovimento } from "@/lib/scroll";

const CLASSE_DIALOGO =
  "m-auto w-[min(28rem,calc(100vw-1.5rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-[rgb(20_11_26/0.72)] backdrop:backdrop-blur-[4px]";

/** O papel tirado do monte: o bilhete coberto até revelar. Fechar antes de revelar não abre o vale. */
export function DialogoVale({
  vale,
  numero,
  total,
  aoRevelar,
  aoFechar,
}: {
  /** null: fechado. */
  vale: Vale | null;
  numero: number;
  total: number;
  aoRevelar: (id: string) => void;
  aoFechar: () => void;
}) {
  const ref = useDialogo(vale !== null);
  return (
    <dialog
      ref={ref}
      aria-labelledby="vale-dialogo-titulo"
      onClose={() => {
        liberarRolagem();
        aoFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className={CLASSE_DIALOGO}
    >
      {vale ? (
        <ConteudoDoVale
          key={vale.id}
          vale={vale}
          numero={numero}
          total={total}
          aoRevelar={aoRevelar}
          aoFechar={() => ref.current?.close()}
        />
      ) : null}
    </dialog>
  );
}

function ConteudoDoVale({
  vale,
  numero,
  total,
  aoRevelar,
  aoFechar,
}: {
  vale: Vale;
  numero: number;
  total: number;
  aoRevelar: (id: string) => void;
  aoFechar: () => void;
}) {
  const [revelado, setRevelado] = useState(false);
  /** Corações por cima do diálogo: ele fica na camada superior, acima do canvas padrão do confete. */
  const confete = useRef<HTMLCanvasElement>(null);

  function revelar() {
    if (revelado) return;
    setRevelado(true);
    aoRevelar(vale.id);
    vibrar([10, 30, 10]);
    if (!prefereMenosMovimento()) void explosaoDeCoracoes({ x: 0.5, y: 0.45 }, confete.current);
  }

  return (
    <div className="relative pt-2 text-center text-[#fbf6ee]">
      <BotaoFechar aoFechar={aoFechar} />
      <p id="vale-dialogo-titulo" className="mb-4 text-eyebrow font-medium text-[#e3c07f] uppercase">
        Vale nº {numero} de {total}
      </p>
      <div className="relative">
        {/* Sem spoiler: até revelar, o vale fica fora da árvore de acessibilidade. */}
        <div aria-hidden={revelado ? undefined : true}>
          <Bilhete vale={vale} numero={numero} />
        </div>
        <Raspadinha revelado={revelado} aoRaspar={revelar} />
      </div>
      <p className="mt-4 min-h-8 font-hand text-[1.5rem] leading-tight text-[#f9d5dd]" aria-live="polite">
        {revelado ? `Vale ${vale.titulo}! ${vale.emoji}` : "raspa com o dedo ♡"}
      </p>
      <div className="mt-4 flex justify-center">
        {revelado ? (
          <Button onClick={aoFechar}>Guardar na carteira</Button>
        ) : (
          <button
            type="button"
            onClick={revelar}
            className="min-h-11 px-3 text-sm text-[#c9b3c0] underline underline-offset-4 hover:text-[#fbf6ee]"
          >
            Revelar de uma vez
          </button>
        )}
      </div>
      <canvas ref={confete} aria-hidden className="pointer-events-none fixed inset-0 z-10 size-full" />
    </div>
  );
}

/** "Ei, curiosa!": tocou num papel ainda trancado. */
export function DialogoAviso({
  aviso,
  aoFechar,
}: {
  aviso: { titulo: string; texto: string } | null;
  aoFechar: () => void;
}) {
  const ref = useDialogo(aviso !== null);
  return (
    <dialog
      ref={ref}
      aria-labelledby="vale-aviso-titulo"
      onClose={() => {
        liberarRolagem();
        aoFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className={CLASSE_DIALOGO}
    >
      {aviso ? (
        <div className="relative rounded-[18px] bg-surface px-6 pt-9 pb-8 text-center text-text shadow-lift">
          <BotaoFechar aoFechar={() => ref.current?.close()} />
          <VersoDoVale className="mx-auto mb-6 aspect-[1.55] w-40 -rotate-3" />
          <h3 id="vale-aviso-titulo" className="text-h2 leading-tight font-medium">
            {aviso.titulo}
          </h3>
          <p className="mt-2 text-muted">{aviso.texto}</p>
          <div className="mt-6 flex justify-center">
            <Button onClick={() => ref.current?.close()}>Tá bom</Button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
