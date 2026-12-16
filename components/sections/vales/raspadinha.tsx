"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Largura do risco do dedo, em px de CSS. */
const TRACO = 34;
/** Fração raspada que revela o vale. */
const LIMITE = 0.5;
/** Confere a fração a cada N movimentos (getImageData é caro). */
const CONFERIR_A_CADA = 12;

/** Fração dos pixels amostrados (de `passo` em `passo`) com alfa 0, ou seja, já raspados. */
export function fracaoRaspada(rgba: Uint8ClampedArray, passo = 40): number {
  let amostras = 0;
  let raspados = 0;
  for (let i = 3; i < rgba.length; i += 4 * passo) {
    amostras++;
    if (rgba[i] === 0) raspados++;
  }
  return amostras === 0 ? 0 : raspados / amostras;
}

function pintarCobertura(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, largura: number, altura: number) {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.round(largura * dpr);
  canvas.height = Math.round(altura * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const ouro = ctx.createLinearGradient(0, 0, largura, altura);
  ouro.addColorStop(0, "#c9a24f");
  ouro.addColorStop(0.45, "#f1d28a");
  ouro.addColorStop(0.55, "#e9c46f");
  ouro.addColorStop(1, "#b88a35");
  ctx.fillStyle = ouro;
  ctx.fillRect(0, 0, largura, altura);

  ctx.fillStyle = "rgb(107 31 58 / 0.55)";
  for (let x = 11; x < largura; x += 22) {
    for (let y = 11; y < altura; y += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const caligrafia = getComputedStyle(document.documentElement).getPropertyValue("--font-caveat").trim() || "cursive";
  ctx.fillStyle = "#6b1f3a";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `600 30px ${caligrafia}`;
  ctx.fillText("raspe aqui ♡", largura / 2, altura / 2);

  ctx.globalCompositeOperation = "destination-out";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = TRACO;
}

/**
 * Camada dourada que ela raspa com o dedo (ou o mouse) por cima do bilhete.
 * Sem canvas 2D (jsdom), fica a cobertura lisa; o "Revelar de uma vez" do diálogo continua valendo.
 */
export function Raspadinha({ revelado, aoRaspar }: { revelado: boolean; aoRaspar: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const aoRasparRef = useRef(aoRaspar);
  /** Canvas pintado: a cobertura lisa (que evita mostrar o vale antes da 1ª pintura) pode sair. */
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    aoRasparRef.current = aoRaspar;
  });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d", { willReadFrequently: true });
    if (!canvas || !ctx) return;

    let pintado = false;
    let acabou = false;
    let riscando = false;
    let ultimo: [number, number] | null = null;
    let movimentos = 0;

    // O diálogo abre (showModal) depois deste efeito: só dá para medir quando ele já tem tamanho.
    const pintar = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (pintado || width === 0 || height === 0) return;
      pintado = true;
      pintarCobertura(canvas, ctx, width, height);
      setPronto(true);
    };
    const observador = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(pintar);
    observador?.observe(canvas);
    pintar();

    const ponto = (e: PointerEvent): [number, number] => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const conferir = () => {
      if (acabou || !pintado) return;
      if (fracaoRaspada(ctx.getImageData(0, 0, canvas.width, canvas.height).data) > LIMITE) {
        acabou = true;
        aoRasparRef.current();
      }
    };
    const riscar = (p: [number, number]) => {
      ctx.beginPath();
      ctx.moveTo(...(ultimo ?? p));
      ctx.lineTo(...p);
      ctx.stroke();
      ultimo = p;
      if (++movimentos % CONFERIR_A_CADA === 0) conferir();
    };
    const aoDescer = (e: PointerEvent) => {
      if (!pintado || acabou) return;
      riscando = true;
      ultimo = null;
      canvas.setPointerCapture(e.pointerId);
      riscar(ponto(e));
    };
    const aoMover = (e: PointerEvent) => {
      if (riscando) riscar(ponto(e));
    };
    const aoSoltar = () => {
      if (!riscando) return;
      riscando = false;
      ultimo = null;
      conferir();
    };

    canvas.addEventListener("pointerdown", aoDescer);
    canvas.addEventListener("pointermove", aoMover);
    canvas.addEventListener("pointerup", aoSoltar);
    canvas.addEventListener("pointercancel", aoSoltar);
    return () => {
      observador?.disconnect();
      canvas.removeEventListener("pointerdown", aoDescer);
      canvas.removeEventListener("pointermove", aoMover);
      canvas.removeEventListener("pointerup", aoSoltar);
      canvas.removeEventListener("pointercancel", aoSoltar);
    };
  }, []);

  return (
    <div
      aria-hidden
      className={cn(
        "absolute inset-0 transition-opacity duration-500",
        revelado && "pointer-events-none opacity-0",
      )}
    >
      {pronto ? null : <span className="vale-cobertura vale-mascara" />}
      <canvas ref={ref} className="vale-mascara absolute inset-0 size-full cursor-grab touch-none rounded-[6px]" />
    </div>
  );
}
