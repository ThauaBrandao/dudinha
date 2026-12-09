"use client";

import type { ReactNode } from "react";
import { m } from "motion/react";
import { DUR, EASE_OUT_SOFT } from "@/lib/motion";

type Props = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

/** Entrada padrão ao rolar: fade + subida, uma vez só. */
export function Reveal({ children, className, delay = 0, y = 24 }: Props) {
  return (
    <m.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: DUR.medio, ease: EASE_OUT_SOFT, delay }}
    >
      {children}
    </m.div>
  );
}
