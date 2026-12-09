"use client";

import { useEffect, useRef } from "react";
import { CAMINHO_CORACAO, CORES_AMOR } from "@/lib/coracao";
import { prefereMenosMovimento } from "@/lib/scroll";
import { cn } from "@/lib/cn";

type Coracao = {
  x: number;
  y: number;
  tamanho: number;
  velocidade: number;
  amplitude: number;
  fase: number;
  alpha: number;
  cor: string;
};

type Props = { quantidade?: number; className?: string; cores?: string[] };

/** Corações subindo devagar. Canvas próprio (~2 KB), sem tsParticles. */
export function FloatingHearts({ quantidade = 14, className, cores = CORES_AMOR }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || prefereMenosMovimento()) return;

    const caminho = new Path2D(CAMINHO_CORACAO);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let largura = 0;
    let altura = 0;
    let visivel = true;
    let raf = 0;
    let anterior = performance.now();

    const novo = (emQualquerAltura: boolean): Coracao => ({
      x: Math.random() * largura,
      y: emQualquerAltura ? Math.random() * altura : altura + 30,
      tamanho: 8 + Math.random() * 16,
      velocidade: 12 + Math.random() * 26, // px/s
      amplitude: 6 + Math.random() * 18,
      fase: Math.random() * Math.PI * 2,
      alpha: 0.25 + Math.random() * 0.45,
      cor: cores[Math.floor(Math.random() * cores.length)] ?? "#E0607E",
    });

    const redimensionar = () => {
      const r = canvas.getBoundingClientRect();
      largura = r.width;
      altura = r.height;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
    };
    redimensionar();
    const coracoes = Array.from({ length: quantidade }, () => novo(true));

    const quadro = (agora: number) => {
      const dt = Math.min((agora - anterior) / 1000, 0.05);
      anterior = agora;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, largura, altura);
      for (let i = 0; i < coracoes.length; i++) {
        const c = coracoes[i]!;
        c.y -= c.velocidade * dt;
        c.fase += dt * 0.9;
        if (c.y < -30) coracoes[i] = novo(false);
        const escala = c.tamanho / 32;
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = c.cor;
        ctx.translate(c.x + Math.sin(c.fase) * c.amplitude, c.y);
        ctx.rotate(Math.sin(c.fase * 0.7) * 0.25);
        ctx.scale(escala, escala);
        ctx.translate(-16, -15);
        ctx.fill(caminho);
        ctx.restore();
      }
      raf = requestAnimationFrame(quadro);
    };

    const iniciar = () => {
      cancelAnimationFrame(raf);
      if (!visivel || document.hidden) return;
      anterior = performance.now();
      raf = requestAnimationFrame(quadro);
    };

    const ro = new ResizeObserver(redimensionar);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visivel = Boolean(e?.isIntersecting);
      iniciar();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", iniciar);
    iniciar();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", iniciar);
    };
  }, [quantidade, cores]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    />
  );
}
