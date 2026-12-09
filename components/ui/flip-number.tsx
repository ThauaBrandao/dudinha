"use client";

import { AnimatePresence, m } from "motion/react";
import { cn } from "@/lib/cn";

/** Número cujos dígitos trocam com um slide vertical. */
export function FlipNumber({ valor, minDigitos = 2, className }: { valor: number | null; minDigitos?: number; className?: string }) {
  const texto = valor === null ? "–".repeat(minDigitos) : String(valor).padStart(minDigitos, "0");
  return (
    <span className={cn("tabular inline-flex overflow-hidden", className)} aria-hidden>
      {texto.split("").map((digito, i) => (
        <span key={`${texto.length}-${i}`} className="relative inline-block w-[0.62em] text-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={digito}
              className="inline-block"
              initial={{ y: "-70%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: "70%", opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {digito}
            </m.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}
