"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import { animate, useMotionValue, type MotionValue } from "motion/react";

type Opcoes = {
  /** "x" para swipe horizontal (mantém a rolagem vertical); "xy" para arrastar livre. */
  eixo: "x" | "xy";
  /** Elemento que limita o arraste (o item não sai dele). */
  limite?: RefObject<HTMLElement | null>;
  /** Volta para a posição inicial ao soltar. */
  voltarAoSoltar?: boolean;
  aoSoltar?: (info: { dx: number; dy: number; vx: number }) => void;
};

export type Arrastar = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  /** true se o último gesto foi arraste (use para ignorar o clique que vem depois). */
  arrastou: RefObject<boolean>;
  handlers: {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
    onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
  };
};

const LIMIAR = 6;

/**
 * Arraste com pointer events + motion values.
 * Substitui o `drag` do Motion, que ligaria a "projection" em todos os elementos animados da página.
 */
export function useArrastar({ eixo, limite, voltarAoSoltar = false, aoSoltar }: Opcoes): Arrastar {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const arrastou = useRef(false);
  const estado = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    t: number;
    ultimoX: number;
    caixa: { minX: number; maxX: number; minY: number; maxY: number } | null;
  } | null>(null);

  const prender = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

  function onPointerDown(e: ReactPointerEvent<HTMLElement>) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    arrastou.current = false;
    let caixa = null;
    const lim = limite?.current?.getBoundingClientRect();
    if (lim) {
      const r = e.currentTarget.getBoundingClientRect();
      caixa = {
        minX: x.get() - (r.left - lim.left),
        maxX: x.get() + (lim.right - r.right),
        minY: y.get() - (r.top - lim.top),
        maxY: y.get() + (lim.bottom - r.bottom),
      };
    }
    estado.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: x.get(),
      oy: y.get(),
      t: performance.now(),
      ultimoX: e.clientX,
      caixa,
    };
  }

  function onPointerMove(e: ReactPointerEvent<HTMLElement>) {
    const s = estado.current;
    if (!s || s.id !== e.pointerId) return;
    const dx = e.clientX - s.sx;
    const dy = e.clientY - s.sy;
    if (!arrastou.current) {
      if (Math.hypot(dx, dy) < LIMIAR) return;
      // No swipe horizontal, um gesto mais vertical é rolagem: deixa o navegador cuidar.
      if (eixo === "x" && Math.abs(dy) > Math.abs(dx)) {
        estado.current = null;
        return;
      }
      arrastou.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    let nx = s.ox + dx;
    let ny = s.oy + (eixo === "xy" ? dy : 0);
    if (s.caixa) {
      nx = prender(nx, s.caixa.minX, s.caixa.maxX);
      ny = prender(ny, s.caixa.minY, s.caixa.maxY);
    }
    x.set(nx);
    if (eixo === "xy") y.set(ny);
    s.ultimoX = e.clientX;
  }

  function finalizar(e: ReactPointerEvent<HTMLElement>, cancelado: boolean) {
    const s = estado.current;
    estado.current = null;
    if (!s || s.id !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    if (!arrastou.current) return;
    const dt = Math.max(1, performance.now() - s.t);
    const dx = x.get() - s.ox;
    const dy = y.get() - s.oy;
    if (!cancelado) aoSoltar?.({ dx, dy, vx: ((e.clientX - s.sx) / dt) * 1000 });
    if (voltarAoSoltar) {
      animate(x, 0, { type: "spring", stiffness: 300, damping: 26 });
      animate(y, 0, { type: "spring", stiffness: 300, damping: 26 });
    }
  }

  return {
    x,
    y,
    arrastou,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (e) => finalizar(e, false),
      onPointerCancel: (e) => finalizar(e, true),
    },
  };
}
