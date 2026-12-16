"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { gravarJSON, lerJSON } from "@/lib/storage";
import { normalizarLidos } from "@/lib/estante";
import { diaSP, normalizarDia } from "@/lib/bloqueio";

/** Fica em localStorage como nh:estante:lidos (só no aparelho dela). */
export const CHAVE_LIDOS = "estante:lidos";
/** Dia (AAAA-MM-DD, SP) da última carta aberta: é dele que conta a espera da próxima. */
export const CHAVE_ULTIMA = "estante:ultimaCarta";

type Estado = { lista: string[]; ultima: string | null };

/** Livros terminados (cartas abertas). Lê depois de montar, para não divergir do HTML do servidor. */
export function useLidos(ids: readonly string[]): {
  lidos: ReadonlySet<string>;
  marcar: (id: string) => void;
  ultimaCarta: string | null;
} {
  const [estado, setEstado] = useState<Estado>({ lista: [], ultima: null });
  const chaveIds = ids.join("|");

  useEffect(() => {
    setEstado({
      lista: normalizarLidos(lerJSON<unknown>(CHAVE_LIDOS, []), ids),
      ultima: normalizarDia(lerJSON<unknown>(CHAVE_ULTIMA, null)),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chaveIds representa ids
  }, [chaveIds]);

  const marcar = useCallback(
    (id: string) => {
      if (!ids.includes(id)) return;
      setEstado((atual) => {
        if (atual.lista.includes(id)) return atual;
        // Outra aba pode ter gravado depois que esta montou: junta em vez de sobrescrever.
        // Gravar aqui é idempotente: o StrictMode pode rodar o updater duas vezes.
        const salvos = normalizarLidos(lerJSON<unknown>(CHAVE_LIDOS, []), ids);
        const lista = normalizarLidos([...salvos, ...atual.lista, id], ids);
        gravarJSON(CHAVE_LIDOS, lista);
        // Já aberta noutra aba: o dia que vale é o de lá.
        if (salvos.includes(id)) return { lista, ultima: normalizarDia(lerJSON<unknown>(CHAVE_ULTIMA, null)) };
        const ultima = diaSP(new Date());
        gravarJSON(CHAVE_ULTIMA, ultima);
        return { lista, ultima };
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chaveIds representa ids
    [chaveIds],
  );

  const lidos = useMemo(() => new Set(estado.lista), [estado.lista]);
  return { lidos, marcar, ultimaCarta: estado.ultima };
}
