"use client";

import { useEffect, useState } from "react";

/** Data atual atualizada a cada segundo (alinhada à virada do segundo). null antes de montar (evita erro de hidratação). */
export function useAgora(intervaloMs = 1000): Date | null {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const d = new Date();
      setAgora(d);
      timer = setTimeout(tick, intervaloMs - (d.getTime() % intervaloMs) + 5);
    };
    tick();
    return () => clearTimeout(timer);
  }, [intervaloMs]);
  return agora;
}
