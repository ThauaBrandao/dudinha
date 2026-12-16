"use client";

import { useEffect, useState } from "react";
import { diaSP } from "@/lib/bloqueio";

/** Conferência do dia com a página aberta: a carta destrava até 1 minuto depois da meia-noite. */
const CONFERIR_MS = 60_000;

/**
 * O dia de hoje (AAAA-MM-DD) no relógio de São Paulo. null no primeiro render, para não divergir
 * do HTML do servidor; depois confere de novo quando a aba volta a ficar visível e a cada minuto.
 */
export function useHoje(): string | null {
  const [hoje, setHoje] = useState<string | null>(null);

  useEffect(() => {
    const atualizar = () => setHoje(diaSP(new Date()));
    const aoVoltar = () => {
      if (document.visibilityState === "visible") atualizar();
    };
    atualizar();
    document.addEventListener("visibilitychange", aoVoltar);
    const intervalo = window.setInterval(atualizar, CONFERIR_MS);
    return () => {
      document.removeEventListener("visibilitychange", aoVoltar);
      window.clearInterval(intervalo);
    };
  }, []);

  return hoje;
}
