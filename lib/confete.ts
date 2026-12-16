import { CAMINHO_CORACAO, CORES_AMOR } from "./coracao";

type Confetti = typeof import("canvas-confetti");

let carregando: Promise<Confetti> | null = null;
const obter = () => (carregando ??= import("canvas-confetti").then((m) => m.default));

async function formas(confetti: Confetti) {
  const coracao = confetti.shapeFromPath({ path: CAMINHO_CORACAO });
  return [coracao, coracao, "circle" as const];
}

/**
 * Explosão de corações a partir de um ponto (0..1 da tela).
 * `alvo`: canvas onde desenhar, para aparecer por cima de um <dialog> aberto com showModal
 * (a camada superior fica acima de qualquer z-index do canvas padrão, preso no <body>).
 */
export async function explosaoDeCoracoes(origem = { x: 0.5, y: 0.6 }, alvo?: HTMLCanvasElement | null): Promise<void> {
  const global = await obter();
  const shapes = await formas(global);
  const confetti = alvo ? global.create(alvo, { resize: true, disableForReducedMotion: true }) : global;
  const base = { origin: origem, colors: CORES_AMOR, shapes, disableForReducedMotion: true, zIndex: 70 };
  confetti({ ...base, particleCount: 70, spread: 80, startVelocity: 42, scalar: 1.3 });
  setTimeout(() => confetti({ ...base, particleCount: 40, spread: 120, startVelocity: 30, scalar: 1 }), 180);
}

/** Corações caindo do topo durante alguns segundos (easter egg). */
export async function chuvaDeCoracoes(duracaoMs = 2800): Promise<void> {
  const confetti = await obter();
  const shapes = await formas(confetti);
  const fim = Date.now() + duracaoMs;
  const quadro = () => {
    confetti({
      particleCount: 4,
      startVelocity: 0,
      ticks: 320,
      gravity: 0.55,
      drift: Math.random() - 0.5,
      origin: { x: Math.random(), y: -0.05 },
      colors: CORES_AMOR,
      shapes,
      scalar: 1.2 + Math.random(),
      disableForReducedMotion: true,
      zIndex: 70,
    });
    if (Date.now() < fim) requestAnimationFrame(quadro);
  };
  quadro();
}

/** Confete de festa pelos dois lados (aniversário, resultado do quiz, "sim"). */
export async function confeteFesta(): Promise<void> {
  const confetti = await obter();
  const shapes = await formas(confetti);
  const base = { colors: CORES_AMOR, shapes, disableForReducedMotion: true, zIndex: 70, particleCount: 60, spread: 70, startVelocity: 55 };
  confetti({ ...base, angle: 60, origin: { x: 0, y: 0.75 } });
  confetti({ ...base, angle: 120, origin: { x: 1, y: 0.75 } });
}
