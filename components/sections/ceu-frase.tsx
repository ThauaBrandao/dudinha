"use client";

import { useEffect, useRef, type RefObject } from "react";
import { ligarVizinhas } from "@/lib/estrelas";
import { esperarFontes, pontosDaFrase, type FontesDaFrase } from "@/lib/frase-no-canvas";
import { prefereMenosMovimento } from "@/lib/scroll";

type Props = {
  frase: string;
  fontes: FontesDaFrase;
  /** Bloco de texto da seção: a frase fica acima dele. */
  textoRef: RefObject<HTMLElement | null>;
  /** Chamado uma vez, quando a última estrela chega. */
  aoFormar: () => void;
};

type EstrelaDaFrase = {
  ox: number;
  oy: number; // de onde sai
  cx: number;
  cy: number; // ponto de controle da curva
  tx: number;
  ty: number; // onde pousa
  atraso: number;
  dur: number;
  chegada: number; // em segundos
  r: number;
  forte: boolean;
  fase: number;
  xn: number; // posição normalizada na frase (0 → 1), para o brilho que corre
};
type EstrelaDoFundo = { x: number; y: number; r: number; fase: number };
type Cadente = {
  t: number;
  x: number;
  y: number;
  ang: number;
  vel: number;
  vida: number;
  comp: number;
};

const OURO = "#F3D28E";
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Estrela pré-desenhada (gradiente radial 64×64): desenhar imagem é bem mais barato que arc. */
function sprite(paradas: [number, string][]): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  if (!g) return c;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [o, cor] of paradas) gr.addColorStop(o, cor);
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/**
 * Céu noturno do final: as estrelas giram juntas como uma nuvem dourada, pousam nas letras da
 * frase e se ligam como uma constelação. Depois, um brilho corre pela frase de tempos em tempos
 * e passa uma estrela cadente. O relógio só anda com a seção visível e a aba ativa.
 */
export function CeuFrase({ frase, fontes, textoRef, aoFormar }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const aoFormarRef = useRef(aoFormar);
  useEffect(() => {
    aoFormarRef.current = aoFormar;
  }, [aoFormar]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    const aux = ctx
      ? document.createElement("canvas").getContext("2d", { willReadFrequently: true })
      : null;
    if (!canvas || !ctx || !aux) return;
    const reduzido = prefereMenosMovimento();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const NUCLEO_OURO = sprite([
      [0, "rgba(255,251,240,1)"],
      [0.28, "rgba(247,222,165,1)"],
      [0.5, "rgba(243,210,142,.32)"],
      [1, "rgba(243,210,142,0)"],
    ]);
    const HALO_OURO = sprite([
      [0, "rgba(243,206,140,.5)"],
      [0.35, "rgba(240,180,120,.14)"],
      [1, "rgba(240,180,120,0)"],
    ]);
    const NUCLEO_CREME = sprite([
      [0, "rgba(255,255,255,1)"],
      [0.28, "rgba(251,246,238,1)"],
      [0.5, "rgba(251,246,238,.28)"],
      [1, "rgba(251,246,238,0)"],
    ]);

    let largura = 0;
    let altura = 0;
    let fundo: EstrelaDoFundo[] = [];
    let estrelas: EstrelaDaFrase[] = [];
    let arestas: [number, number][] = [];
    let cadentes: Cadente[] = [];
    let tFim = 0;
    let pronto = false; // fontes carregadas e pontos calculados
    let visivel = false;
    let formou = false;
    let vivo = true;
    let raf = 0;
    // relógio que pausa: segundos já vividos + o trecho em curso (desde `retomada`)
    let vivido = 0;
    let retomada: number | null = null;
    const agoraEmSegundos = (agora: number) =>
      vivido + (retomada === null ? 0 : (agora - retomada) / 1000);

    const montar = () => {
      const rect = canvas.getBoundingClientRect();
      largura = rect.width;
      altura = rect.height;
      canvas.width = Math.round(largura * dpr);
      canvas.height = Math.round(altura * dpr);
      const estreito = largura < 640;
      const texto = textoRef.current;
      const base = (texto ? texto.offsetTop : altura) - altura * (estreito ? 0.05 : 0.07);
      const pts = pontosDaFrase(
        aux,
        frase,
        { largura, topo: altura * (estreito ? 0.07 : 0.08), base },
        fontes,
      );

      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      for (const p of pts) {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      }
      estrelas = pts.map((p) => {
        const ox = Math.random() * largura;
        const oy = Math.random() * altura;
        const dx = p.x - ox;
        const dy = p.y - oy;
        const dist = Math.hypot(dx, dy) || 1;
        // caminho em curva, todas girando para o mesmo lado (parece um redemoinho de estrelas)
        const curva = (0.12 + Math.random() * 0.3) * dist;
        const atraso = 0.3 + Math.random() * 2.2;
        const dur = 2.8 + Math.random() * 0.9;
        const forte = Math.random() < 0.07;
        return {
          ox,
          oy,
          tx: p.x,
          ty: p.y,
          cx: (ox + p.x) / 2 - (dy / dist) * curva,
          cy: (oy + p.y) / 2 + (dx / dist) * curva,
          atraso,
          dur,
          chegada: atraso + dur,
          forte,
          r:
            Math.min(1.8, Math.max(0.75, p.distMin * 0.3)) *
            (0.7 + Math.random() * 0.5) *
            (forte ? 1.4 : 1),
          fase: Math.random() * Math.PI * 2,
          xn:
            ((p.x - minX) / (maxX - minX || 1) + (0.18 * (p.y - minY)) / (maxY - minY || 1)) / 1.18,
        };
      });
      tFim = estrelas.reduce((m, e) => Math.max(m, e.chegada), 0);
      arestas = ligarVizinhas(pts);

      fundo = Array.from({ length: estreito ? 110 : 180 }, () => ({
        x: Math.random() * largura,
        y: Math.random() * altura,
        r: 0.4 + Math.random() * 1.1,
        fase: Math.random() * Math.PI * 2,
      }));

      cadentes = [];
      let tc = tFim + 1.6;
      for (let k = 0; k < 14; k++) {
        cadentes.push({
          t: tc,
          x: largura * (0.45 + Math.random() * 0.5),
          y: altura * (0.02 + Math.random() * 0.16),
          ang: Math.PI * (0.78 + Math.random() * 0.1),
          vel: (estreito ? 520 : 900) * (0.85 + Math.random() * 0.3),
          vida: 0.9 + Math.random() * 0.3,
          comp: estreito ? 90 : 160,
        });
        tc += 6 + Math.random() * 6;
      }
    };

    const estrela = (
      nucleo: HTMLCanvasElement,
      halo: HTMLCanvasElement | null,
      x: number,
      y: number,
      r: number,
      a: number,
      extra = 0,
      forte = false,
    ) => {
      if (a <= 0.003) return;
      ctx.globalAlpha = Math.min(1, a);
      const d = r * 4.8;
      ctx.drawImage(nucleo, x - d / 2, y - d / 2, d, d);
      if (!halo) return;
      const R = r * (forte ? 9 : 5.5) * (1 + extra * 0.9);
      ctx.globalAlpha = Math.min(1, Math.min(1, a) * (forte ? 0.55 : 0.26) + extra * 0.35);
      ctx.drawImage(halo, x - R, y - R, R * 2, R * 2);
    };

    const ponto = { x: 0, y: 0 };
    const naCurva = (e: EstrelaDaFrase, q: number) => {
      const u = 1 - q;
      ponto.x = u * u * e.ox + 2 * u * q * e.cx + q * q * e.tx;
      ponto.y = u * u * e.oy + 2 * u * q * e.cy + q * q * e.ty;
    };

    const desenhar = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, largura, altura);

      // linhas da constelação, finas, surgindo depois que as duas pontas chegam
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = OURO;
      for (const [i, j] of arestas) {
        const a = estrelas[i]!;
        const b = estrelas[j]!;
        const v = clamp01((t - Math.max(a.chegada, b.chegada) - 0.2) / 0.9);
        if (v <= 0) continue;
        ctx.globalAlpha = 0.2 * v;
        ctx.beginPath();
        ctx.moveTo(a.tx, a.ty);
        ctx.lineTo(b.tx, b.ty);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "lighter";
      for (const e of fundo) {
        const brilho = reduzido ? 0.85 : (0.55 + 0.45 * Math.sin(t * 1.43 + e.fase)) * 0.85;
        estrela(NUCLEO_CREME, null, e.x, e.y, e.r, brilho);
      }

      // brilho que corre pela frase de tempos em tempos, depois de pronta
      const depois = t - tFim - 0.8;
      let onda: number | null = null;
      if (!reduzido && depois > 0 && depois % 7 < 2.8) onda = -0.25 + ((depois % 7) / 2.8) * 1.5;
      const acender = clamp01(t / 1.4);

      for (const e of estrelas) {
        const p = clamp01((t - e.atraso) / e.dur);
        const q = easeInOut(p);
        let x = e.tx;
        let y = e.ty;
        if (p <= 0) {
          x = e.ox;
          y = e.oy;
        } else if (p < 1) {
          naCurva(e, q);
          x = ponto.x;
          y = ponto.y;
        }
        const pisca =
          p >= 1
            ? 0.9 + 0.1 * Math.sin(t * 1.43 + e.fase)
            : 0.7 + 0.3 * Math.sin(t * 1.43 + e.fase);
        const dt = (t - e.chegada) / 0.24;
        const lampejo = Math.exp(-dt * dt); // acende ao chegar
        const brilhoOnda = onda === null ? 0 : 0.75 * Math.exp(-(((e.xn - onda) / 0.06) ** 2));
        const base = 0.26 * acender;
        const a = (base + (1 - base) * q) * pisca;
        const extra = lampejo * 0.9 + brilhoOnda;
        const r = e.r * (1 + 0.6 * lampejo + 0.3 * brilhoOnda);

        // rastro de purpurina enquanto voa: pontinhos que vão sumindo atrás da estrela
        if (p > 0 && p < 1) {
          const voo = Math.sin(Math.PI * p);
          for (let k = 1; k <= 4; k++) {
            naCurva(e, easeInOut(Math.max(0, p - k * 0.022)));
            estrela(
              NUCLEO_OURO,
              null,
              ponto.x,
              ponto.y,
              r * (1 - k * 0.16),
              voo * 0.5 * (1 - k * 0.22) * a,
            );
          }
        }
        estrela(NUCLEO_OURO, HALO_OURO, x, y, r, a + extra * 0.3, extra, e.forte);
      }

      if (reduzido) return;
      ctx.lineCap = "round";
      ctx.lineWidth = 1.4;
      for (const c of cadentes) {
        const idade = t - c.t;
        if (idade < 0 || idade > c.vida) continue;
        const k = idade / c.vida;
        const dx = Math.cos(c.ang);
        const dy = Math.sin(c.ang);
        const hx = c.x + dx * c.vel * idade;
        const hy = c.y + dy * c.vel * idade;
        const comp = c.comp * Math.min(1, k * 3);
        const g = ctx.createLinearGradient(hx - dx * comp, hy - dy * comp, hx, hy);
        g.addColorStop(0, "rgba(251,246,238,0)");
        g.addColorStop(1, "rgba(251,246,238,.9)");
        ctx.globalAlpha = Math.sin(Math.PI * k);
        ctx.strokeStyle = g;
        ctx.beginPath();
        ctx.moveTo(hx - dx * comp, hy - dy * comp);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        estrela(NUCLEO_CREME, null, hx, hy, 1.3, Math.sin(Math.PI * k));
      }
    };

    const avisarSeFormou = (t: number) => {
      if (formou || t < tFim + 0.1) return;
      formou = true;
      aoFormarRef.current();
    };

    const quadro = (agora: number) => {
      const t = agoraEmSegundos(agora);
      desenhar(t);
      avisarSeFormou(t);
      raf = requestAnimationFrame(quadro);
    };

    /** Liga ou pausa conforme a seção está visível e a aba ativa. */
    const ligar = () => {
      cancelAnimationFrame(raf);
      const agora = performance.now();
      const rodar = pronto && visivel && !document.hidden;
      if (!rodar) {
        if (retomada !== null) vivido = agoraEmSegundos(agora);
        retomada = null;
        return;
      }
      if (reduzido) {
        // sem movimento: a frase já formada, com as linhas, num quadro só
        desenhar(tFim + 2);
        avisarSeFormou(Infinity);
        return;
      }
      if (retomada === null) retomada = agora;
      raf = requestAnimationFrame(quadro);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visivel = Boolean(e?.isIntersecting);
        ligar();
      },
      { threshold: 0.25 },
    );
    io.observe(canvas);
    const ro = new ResizeObserver(() => {
      if (!pronto) return;
      montar(); // mantém o relógio: só os alvos mudam
      ligar();
    });
    ro.observe(canvas);
    document.addEventListener("visibilitychange", ligar);

    // As estrelas só sabem onde pousar com as letras certas: espera as duas fontes.
    void esperarFontes(document.fonts, fontes, frase).then(() => {
      if (!vivo) return;
      montar();
      pronto = true;
      ligar();
    });

    return () => {
      vivo = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", ligar);
    };
  }, [frase, fontes, textoRef]);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
