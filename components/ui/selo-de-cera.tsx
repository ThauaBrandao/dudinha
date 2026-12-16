"use client";

import { m } from "motion/react";
import { cn } from "@/lib/cn";
import { EASE_OUT_SOFT } from "@/lib/motion";

/** Selo de cera com coração que se parte em dois (Carta e cartas da estante). */
export function SeloDeCera({ quebrado, className }: { quebrado: boolean; className?: string }) {
  const coracao =
    "M20 27.5c-3.6-2.8-8.4-6.2-8.5-10.7-.1-2.8 2.1-4.8 4.5-4.7 1.7.1 3 1.1 4 2.5 1-1.5 2.3-2.6 4.1-2.6 2.5 0 4.4 2.1 4.2 4.9-.2 4.4-4.9 7.8-8.3 10.6Z";
  return (
    <div className={cn("pointer-events-none absolute -translate-x-1/2 -translate-y-1/2", className)}>
      {[-1, 1].map((lado) => (
        <m.svg
          key={lado}
          viewBox="0 0 40 40"
          className="absolute inset-0 size-full drop-shadow-[0_3px_4px_rgb(42_27_34/0.35)]"
          style={{ clipPath: lado < 0 ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)" }}
          animate={quebrado ? { x: lado * 26, y: 30, rotate: lado * 35, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT_SOFT }}
        >
          <path
            d="M20 1.5c3 0 4.6 1.8 7.4 2.4 2.9.6 5.1-.2 7 2 1.9 2.1 1 4.4 1.9 7.2.9 2.8 2.7 4 2.6 7s-2 4.2-2.8 7c-.8 2.9.2 5.1-1.8 7.2-2 2.2-4.3 1.3-7.1 2.1-2.8.8-4.2 2.6-7.2 2.6s-4.4-1.9-7.2-2.6c-2.8-.8-5.1.1-7.1-2.1-2-2.1-1-4.3-1.8-7.2C3 25.3 1.1 24 1.1 21s1.8-4.2 2.6-7c.9-2.8 0-5.1 1.9-7.2s4.1-1.4 7-2C15.4 3.3 17 1.5 20 1.5Z"
            fill="#8E2A48"
          />
          <circle cx="20" cy="20" r="12.5" fill="none" stroke="#6B1F3A" strokeWidth="1.2" opacity="0.7" />
          <path d={coracao} fill="#D4A657" opacity="0.9" />
        </m.svg>
      ))}
    </div>
  );
}
