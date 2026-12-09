"use client";

import { useEffect, useState } from "react";

/**
 * Data atual atualizada a cada segundo (alinhada à virada do segundo).
 * null antes de montar (evita erro de hidratação) e enquanto ativo=false: assim quem usa só
 * calcula alguma coisa quando for mostrar (o contador da capa fica parado atrás do portão).
 */
export function useAgora(intervaloMs = 1000, ativo = true): Date | null {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    if (!ativo) return;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setAgora(d);
      timer = setTimeout(tick, intervaloMs - (d.getTime() % intervaloMs) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, [intervaloMs, ativo]);
  return agora;
}
