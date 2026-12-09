"use client";

import { startTransition, useEffect, useState, type ReactNode } from "react";
import { useExperiencia } from "@/components/experience-provider";

type Props = {
  /** Posição na fila: as seções montam uma de cada vez, nessa ordem. */
  ordem?: number;
  children: ReactNode;
};

/** Intervalo entre uma seção e a próxima: espalha o trabalho em vez de travar o celular de uma vez. */
const INTERVALO_MS = 120;

/**
 * Só monta as seções abaixo da capa depois que o presente abre.
 *
 * Enquanto o portão está fechado ninguém as vê (ele cobre a tela e a rolagem fica travada),
 * então não faz sentido o celular gastar o carregamento montando, animando e medindo tudo
 * isso. `aberto` só vira true no fim da revelação, então nada disputa com a animação de
 * abertura; e cada seção monta dentro de uma transição (baixa prioridade, interrompível).
 */
export function DepoisDeAbrir({ ordem = 0, children }: Props) {
  const { aberto } = useExperiencia();
  const [montar, setMontar] = useState(false);

  useEffect(() => {
    if (!aberto || montar) return;
    const t = setTimeout(() => startTransition(() => setMontar(true)), ordem * INTERVALO_MS);
    return () => clearTimeout(t);
  }, [aberto, montar, ordem]);

  return montar ? children : null;
}
