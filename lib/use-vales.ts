"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Vales } from "@/content/schema";
import { gravarJSON, lerJSON } from "@/lib/storage";
import { normalizarAbertos, normalizarUsados } from "@/lib/vales";

/** Ficam em localStorage como nh:vales:abertos e nh:vales:usados (só no aparelho dela). */
export const CHAVE_ABERTOS = "vales:abertos";
export const CHAVE_USADOS = "vales:usados";

type Estado = { abertos: string[]; usados: Record<string, string> };

/** Vales abertos (na ordem em que ela abriu) e pedidos. Lê depois de montar, para não divergir do HTML do servidor. */
export function useVales(v: Vales): {
  abertos: readonly string[];
  usados: Readonly<Record<string, string>>;
  abrir: (id: string) => void;
  usar: (id: string, dia: string) => void;
} {
  const ids = useMemo(() => v.lista.map((item) => item.id), [v.lista]);
  const naoRepetem = useMemo(() => v.lista.filter((item) => !item.repete).map((item) => item.id), [v.lista]);
  const [estado, setEstado] = useState<Estado>({ abertos: [], usados: {} });

  useEffect(() => {
    setEstado({
      abertos: normalizarAbertos(lerJSON<unknown>(CHAVE_ABERTOS, []), ids),
      usados: normalizarUsados(lerJSON<unknown>(CHAVE_USADOS, {}), naoRepetem),
    });
  }, [ids, naoRepetem]);

  // Gravar dentro do updater é idempotente: o StrictMode pode rodá-lo duas vezes com o mesmo estado.
  const abrir = useCallback(
    (id: string) => {
      if (!ids.includes(id)) return;
      setEstado((atual) => {
        if (atual.abertos.includes(id)) return atual;
        const abertos = [...atual.abertos, id];
        gravarJSON(CHAVE_ABERTOS, abertos);
        return { ...atual, abertos };
      });
    },
    [ids],
  );

  const usar = useCallback(
    (id: string, dia: string) => {
      if (!naoRepetem.includes(id)) return;
      setEstado((atual) => {
        if (atual.usados[id]) return atual;
        const usados = { ...atual.usados, [id]: dia };
        gravarJSON(CHAVE_USADOS, usados);
        return { ...atual, usados };
      });
    },
    [naoRepetem],
  );

  return { abertos: estado.abertos, usados: estado.usados, abrir, usar };
}
