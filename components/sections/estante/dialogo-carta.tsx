"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "motion/react";
import { MessageCircleHeart } from "lucide-react";
import { linkWhatsApp, type LivroNaEstante } from "@/lib/estante";
import { prefereMenosMovimento } from "@/lib/scroll";
import { vibrar } from "@/lib/haptics";
import { EASE_OUT_SOFT } from "@/lib/motion";
import { Button, buttonVariants } from "@/components/ui/button";
import { BotaoFechar, liberarRolagem, SeloExemplo, useDialogo } from "./dialogo-livro";
import { Envelope } from "./grade-de-cartas";

/** Tempo do selo se partir e da aba abrir antes de a carta subir. */
const QUEBRA_DO_SELO_MS = 850;

type Fase = "pergunta" | "abrindo";

export function DialogoCarta({
  livro,
  lido,
  ele,
  whatsapp,
  aviso,
  aoTerminar,
  aoFechar,
}: {
  livro: LivroNaEstante | null;
  lido: boolean;
  ele: string;
  whatsapp?: string;
  /** Carta nova trancada pelo bloqueio: mostra este aviso no lugar da pergunta. */
  aviso: { titulo: string; texto: string } | null;
  aoTerminar: (id: string) => void;
  aoFechar: () => void;
}) {
  const ref = useDialogo(livro !== null);
  const [fase, setFase] = useState<Fase>("pergunta");
  const espera = useRef<number | undefined>(undefined);
  /** Livro com "Terminei!" já tocado: barra o clique duplo e termina mesmo se fechar no meio. */
  const confirmado = useRef<string | null>(null);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  function concluir() {
    window.clearTimeout(espera.current);
    const id = confirmado.current;
    confirmado.current = null;
    setFase("pergunta");
    if (id) aoTerminar(id);
  }

  function terminei() {
    if (!livro || confirmado.current) return;
    confirmado.current = livro.id;
    vibrar([10, 30, 10]);
    if (prefereMenosMovimento()) {
      concluir();
      return;
    }
    setFase("abrindo");
    espera.current = window.setTimeout(concluir, QUEBRA_DO_SELO_MS);
  }

  const mostrarCarta = livro !== null && lido;
  // Só tranca quem ainda está na pergunta: um "Terminei!" já tocado termina de abrir.
  const trancada = !mostrarCarta && aviso !== null && fase === "pergunta";

  return (
    <dialog
      ref={ref}
      aria-labelledby={
        mostrarCarta ? "carta-livro-titulo" : trancada ? "carta-trancada-titulo" : "carta-pergunta-titulo"
      }
      onClose={() => {
        // Fechou no meio da quebra do selo: o "Terminei!" já valeu.
        if (confirmado.current) concluir();
        liberarRolagem();
        aoFechar();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className="m-auto w-[min(32rem,calc(100vw-1.5rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-[rgb(20_11_26/0.6)] backdrop:backdrop-blur-[3px]"
    >
      {livro ? (
        <div className="relative">
          <BotaoFechar aoFechar={() => ref.current?.close()} />
          {mostrarCarta ? (
            <m.article
              key={`carta-${livro.id}`}
              initial={{ opacity: 0, y: 40, rotate: -1 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.7, ease: EASE_OUT_SOFT }}
              className="max-h-[calc(100dvh-2rem)] overflow-auto rounded-sm bg-[#fbf6ee] px-7 pt-9 pb-7 text-[#2a1b22] shadow-[0_1px_2px_rgb(42_27_34/0.1),0_30px_50px_-20px_rgb(0_0_0/0.6)]"
            >
              <p className="mb-1.5 text-eyebrow font-medium text-[#8a6420] uppercase">Abra quando terminar</p>
              <h3 id="carta-livro-titulo" className="mb-3 font-display text-[1.35rem] font-medium text-[#6b1f3a]">
                {livro.titulo}
              </h3>
              {livro.carta.exemplo ? <SeloExemplo /> : null}
              <p className="carta-pautada text-[1.05rem] whitespace-pre-line">{livro.carta.texto}</p>
              <p className="mt-4 text-right font-hand text-[1.7rem] leading-none text-[#6b1f3a]">{ele}</p>
              {whatsapp ? (
                <div className="mt-6 flex justify-center">
                  <a
                    href={linkWhatsApp(whatsapp, livro.titulo)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ variante: "primary", tamanho: "sm" })}
                  >
                    <MessageCircleHeart aria-hidden />
                    Contar pro {ele}
                  </a>
                </div>
              ) : null}
            </m.article>
          ) : trancada ? (
            <div className="max-h-[calc(100dvh-2rem)] overflow-auto rounded-[18px] bg-surface px-6 pt-9 pb-8 text-center text-text shadow-lift">
              <Envelope estado="lacrada" className="mx-auto mb-6 max-w-60" />
              <h3 id="carta-trancada-titulo" className="text-h2 leading-tight font-medium">
                {aviso.titulo}
              </h3>
              <p className="mt-2 text-muted">{aviso.texto}</p>
              <div className="mt-6 flex justify-center">
                <Button onClick={() => ref.current?.close()}>Tá bom</Button>
              </div>
            </div>
          ) : (
            <div className="max-h-[calc(100dvh-2rem)] overflow-auto rounded-[18px] bg-surface px-6 pt-9 pb-8 text-center text-text shadow-lift">
              <Envelope estado={fase === "abrindo" ? "abrindo" : "lacrada"} className="mx-auto mb-6 max-w-60" />
              <h3 id="carta-pergunta-titulo" className="text-h2 leading-tight font-medium">
                Você terminou <em>{livro.titulo}</em>?
              </h3>
              <p className="mt-2 text-muted">A carta desse livro só abre depois da última página.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Button onClick={terminei} disabled={fase !== "pergunta"}>
                  Terminei!
                </Button>
                <Button variante="soft" onClick={() => ref.current?.close()} disabled={fase !== "pergunta"}>
                  Ainda não
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : null}
    </dialog>
  );
}
