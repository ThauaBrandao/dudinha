import type { Vale } from "@/content/schema";
import { cn } from "@/lib/cn";

/** Bilhete de papel com canhoto e bordas picotadas (visual do protótipo). Cores fixas: é papel, nos dois temas. */
export function Bilhete({
  vale,
  numero,
  carimbo,
  className,
}: {
  vale: Vale;
  /** Posição do vale na lista, a partir de 1. */
  numero: number;
  /** Ex.: "Pedido · 12 jan". */
  carimbo?: string;
  className?: string;
}) {
  return (
    <article className={cn("vale-bilhete", className)}>
      <div className="vale-bilhete-papel vale-mascara">
        <div className="vale-canhoto">
          <span className="vale-num">Nº {String(numero).padStart(2, "0")}</span>
        </div>
        <div className="flex items-center gap-4 py-4 pr-5 pl-4">
          <span aria-hidden className="shrink-0 text-[2.6rem] leading-none drop-shadow-[0_3px_3px_rgb(42_27_34/0.15)]">
            {vale.emoji}
          </span>
          <div className="min-w-0">
            <p className="font-hand text-[1.25rem] leading-none text-[#b83a58]">Vale</p>
            <h4 className="font-display text-[1.5rem] leading-[1.1] font-medium text-[#6b1f3a]">{vale.titulo}</h4>
            <p className="mt-1 text-[0.92rem] leading-snug text-[#4a3640]">{vale.descricao}</p>
            <p className="mt-1.5 font-hand text-[1.05rem] leading-none text-[#8a6420]">válido: sem data pra vencer</p>
          </div>
        </div>
      </div>
      {carimbo ? <span className="vale-carimbo">{carimbo}</span> : null}
    </article>
  );
}
