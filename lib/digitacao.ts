"use client";

import { useCallback, useEffect, useState } from "react";
import { prefereMenosMovimento } from "./scroll";

type Opcoes = { ativo: boolean; /** caracteres por segundo */ cps?: number };

/** Efeito de digitação suave (sem som), com pular() e respeito a prefers-reduced-motion. */
export function useDigitacao(texto: string, { ativo, cps = 45 }: Opcoes) {
  const [quantidade, setQuantidade] = useState(0);
  const [pulou, setPulou] = useState(false);

  useEffect(() => {
    if (!ativo || pulou) return;
    if (prefereMenosMovimento()) {
      setQuantidade(texto.length);
      return;
    }
    const passoMs = 40;
    const porPasso = Math.max(1, Math.round((cps * passoMs) / 1000));
    const timer = setInterval(() => {
      setQuantidade((q) => {
        const proximo = Math.min(texto.length, q + porPasso);
        if (proximo >= texto.length) clearInterval(timer);
        return proximo;
      });
    }, passoMs);
    return () => clearInterval(timer);
  }, [ativo, pulou, texto, cps]);

  const pular = useCallback(() => {
    setPulou(true);
    setQuantidade(texto.length);
  }, [texto.length]);

  const total = pulou ? texto.length : quantidade;
  return { visivel: texto.slice(0, total), completo: total >= texto.length && texto.length > 0, pular };
}
