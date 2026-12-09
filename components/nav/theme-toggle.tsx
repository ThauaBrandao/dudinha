"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { aplicarTema, temaAtual, type Tema } from "@/lib/tema";
import { vibrar } from "@/lib/haptics";
import { cn } from "@/lib/cn";

export function ThemeToggle({ className }: { className?: string }) {
  const [tema, setTema] = useState<Tema>("claro");
  useEffect(() => setTema(temaAtual()), []);
  const noite = tema === "noite";

  return (
    <button
      type="button"
      onClick={() => {
        const novo: Tema = noite ? "claro" : "noite";
        aplicarTema(novo);
        setTema(novo);
        vibrar(6);
      }}
      aria-pressed={noite}
      aria-label={noite ? "Desativar modo noite" : "Ativar modo noite"}
      className={cn(
        "flex size-11 items-center justify-center rounded-full text-strong transition-colors hover:bg-surface-soft",
        className,
      )}
    >
      {noite ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
