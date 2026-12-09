"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

type Experiencia = {
  /** O presente já foi aberto nesta visita. */
  aberto: boolean;
  marcarAberto: () => void;
};

const Contexto = createContext<Experiencia>({ aberto: true, marcarAberto: () => {} });

export function ExperienceProvider({ children }: { children: ReactNode }) {
  const [aberto, setAberto] = useState(false);
  const marcarAberto = useCallback(() => setAberto(true), []);
  const valor = useMemo(() => ({ aberto, marcarAberto }), [aberto, marcarAberto]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export const useExperiencia = () => useContext(Contexto);
