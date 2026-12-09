"use client";

import { useEffect, useRef } from "react";
import { m } from "motion/react";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pontosCoracao } from "@/lib/estrelas";
import { prefereMenosMovimento, rolarPara } from "@/lib/scroll";
import { EASE_OUT_SOFT } from "@/lib/motion";

type Props = { frase: string; apelido: string; ele: string };

type Estrela = {
  x: number;
  y: number;
  ox: number;
  oy: number;
  alvo: { x: number; y: number } | null;
  r: number;
  fase: number;
  atraso: number;
};

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Céu noturno: algumas estrelas vão se juntando até formar um coração. */
function Ceu() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduzido = prefereMenosMovimento();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let largura = 0;
    let altura = 0;
    let estrelas: Estrela[] = [];
    let inicio = 0;
    let raf = 0;
    let visivel = false;

    const montar = () => {
      const rect = canvas.getBoundingClientRect();
      largura = rect.width;
      altura = rect.height;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      const total = largura < 640 ? 110 : 180;
      const noCoracao = largura < 640 ? 54 : 72;
      const escala = Math.min(largura, altura) / (largura < 640 ? 44 : 52);
      const alvos = pontosCoracao(noCoracao, largura / 2, altura * 0.3, escala);
      estrelas = Array.from({ length: total }, (_, i) => {
        const x = Math.random() * largura;
        const y = Math.random() * altura;
        return {
          x,
          y,
          ox: x,
          oy: y,
          alvo: alvos[i] ?? null,
          r: i < noCoracao ? 1.1 + Math.random() * 0.9 : 0.4 + Math.random() * 1.1,
          fase: Math.random() * Math.PI * 2,
          atraso: Math.random() * 0.45,
        };
      });
    };

    const desenhar = (agora: number) => {
      // 0 → 1 em ~5 s depois que a seção aparece ("aos poucos")
      const progresso = reduzido ? 1 : Math.min(1, (agora - inicio) / 5200);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, largura, altura);
      for (const e of estrelas) {
        let x = e.ox;
        let y = e.oy;
        if (e.alvo) {
          const p = easeInOut(Math.min(1, Math.max(0, (progresso - e.atraso) / (1 - e.atraso))));
          x = e.ox + (e.alvo.x - e.ox) * p;
          y = e.oy + (e.alvo.y - e.oy) * p;
        }
        const brilho = reduzido ? 0.85 : 0.55 + 0.45 * Math.sin(agora / 700 + e.fase);
        ctx.globalAlpha = brilho;
        ctx.fillStyle = e.alvo ? "#F3D28E" : "#FBF6EE";
        ctx.beginPath();
        ctx.arc(x, y, e.r, 0, Math.PI * 2);
        ctx.fill();
        if (e.alvo && e.r > 1.6) {
          ctx.globalAlpha = brilho * 0.25;
          ctx.beginPath();
          ctx.arc(x, y, e.r * 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reduzido && visivel && !document.hidden) raf = requestAnimationFrame(desenhar);
    };

    const ligar = () => {
      cancelAnimationFrame(raf);
      if (visivel && !document.hidden) raf = requestAnimationFrame(desenhar);
    };

    montar();
    const io = new IntersectionObserver(([e]) => {
      const agoraVisivel = Boolean(e?.isIntersecting);
      if (agoraVisivel && !visivel && inicio === 0) inicio = performance.now();
      visivel = agoraVisivel;
      ligar();
    }, { threshold: 0.25 });
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      montar();
      ligar();
    });
    ro.observe(canvas);
    document.addEventListener("visibilitychange", ligar);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", ligar);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}

export function Finale({ frase, apelido, ele }: Props) {
  return (
    <section
      id="fim"
      data-secao="fim"
      aria-labelledby="fim-titulo"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-brand-night-950 text-brand-cream-100"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(80% 50% at 50% 30%, #2e1c38 0%, transparent 70%), radial-gradient(60% 40% at 80% 100%, #3a1426 0%, transparent 70%)",
        }}
      />
      <Ceu />

      <div className="container-page relative pb-[calc(env(safe-area-inset-bottom)+7rem)] text-center md:pb-24">
        <m.h2
          id="fim-titulo"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2, delay: 1.8, ease: EASE_OUT_SOFT }}
          className="mx-auto max-w-xl font-display text-h1 font-medium text-brand-cream-100"
        >
          {frase}
        </m.h2>
        <m.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2, delay: 2.6, ease: EASE_OUT_SOFT }}
          className="mt-4 font-hand text-[clamp(2.25rem,1.6rem+3vw,3.5rem)] leading-none text-[#F3D28E]"
        >
          Te amo, {apelido}.
        </m.p>
        <m.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1, delay: 3.4 }}
          className="mt-10 flex flex-col items-center gap-6"
        >
          <Button
            variante="ghost"
            onClick={() => rolarPara(0)}
            className="text-brand-cream-100 ring-1 ring-brand-cream-100/30 hover:bg-white/10"
          >
            <ArrowUp aria-hidden /> Ver de novo desde o início
          </Button>
          <p className="text-xs tracking-[0.18em] text-brand-cream-100/70 uppercase">
            Feito à mão, com amor, por {ele}
          </p>
        </m.div>
      </div>
    </section>
  );
}
