"use client";

import { useEffect, useState } from "react";

/**
 * Id da seção que está cruzando o meio da tela.
 * As seções montam aos poucos depois que o presente abre, então novas seções que entram
 * em #conteudo também passam a ser observadas.
 */
export function useSecaoAtiva(ids: readonly string[]): string {
  const [ativa, setAtiva] = useState(ids[0] ?? "");

  useEffect(() => {
    const observadas = new Set<Element>();
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) if (e.isIntersecting) setAtiva(e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    const observarNovas = () => {
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && !observadas.has(el)) {
          observadas.add(el);
          io.observe(el);
        }
      }
    };
    observarNovas();
    const conteudo = document.getElementById("conteudo");
    const mo = conteudo ? new MutationObserver(observarNovas) : null;
    if (conteudo) mo?.observe(conteudo, { childList: true });
    return () => {
      io.disconnect();
      mo?.disconnect();
    };
  }, [ids]);

  return ativa;
}

/** Progresso da rolagem da página (0..1). */
export function useProgressoPagina(): number {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const medir = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        setP(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      });
    };
    medir();
    window.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);
  return p;
}
