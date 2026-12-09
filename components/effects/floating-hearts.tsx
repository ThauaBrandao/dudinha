import { aleatorio } from "@/lib/aleatorio";
import { CAMINHO_CORACAO, CORES_AMOR } from "@/lib/coracao";
import { cn } from "@/lib/cn";

type Props = { quantidade?: number; className?: string };

/**
 * Corações subindo devagar. Cada coração é um SVG com animação CSS de transform,
 * que roda no compositor: nenhum trabalho por quadro na thread principal
 * (um canvas redesenhado a cada quadro custava caro no celular).
 * Posições "aleatórias" determinísticas: o HTML do servidor bate com o do cliente.
 */
export function FloatingHearts({ quantidade = 14, className }: Props) {
  return (
    <div aria-hidden className={cn("motion-off-hidden pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {Array.from({ length: quantidade }, (_, i) => {
        const r = (k: number) => aleatorio(i * 31 + k);
        const tamanho = 10 + r(1) * 16;
        const duracao = 14 + r(2) * 14;
        return (
          <span
            key={i}
            className="absolute bottom-0 block will-change-transform animate-[subir_var(--d)_linear_infinite]"
            style={
              {
                left: `${r(3) * 96}%`,
                "--d": `${duracao}s`,
                animationDelay: `-${r(4) * duracao}s`,
              } as React.CSSProperties
            }
          >
            <span
              className="block animate-[balancar_var(--b)_ease-in-out_infinite_alternate]"
              style={{ "--b": `${2.5 + r(5) * 2.5}s` } as React.CSSProperties}
            >
              <svg
                viewBox="0 0 32 30"
                width={tamanho}
                height={tamanho}
                style={{ opacity: 0.3 + r(6) * 0.45 }}
              >
                <path d={CAMINHO_CORACAO} fill={CORES_AMOR[Math.floor(r(7) * CORES_AMOR.length)]} />
              </svg>
            </span>
          </span>
        );
      })}
    </div>
  );
}
