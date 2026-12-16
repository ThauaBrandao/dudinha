import type { CSSProperties } from "react";
import { LockKeyhole } from "lucide-react";
import { cn } from "@/lib/cn";

/** Ângulos fixos dos papéis (como no protótipo): o monte parece jogado, mas não muda entre visitas. */
const ANGULOS = [-4, 3, -2, 5, 2, -5, 4, -3];

/** Costas do papelzinho: vinho com bolinhas douradas e "Vale ? ? ?". */
export function VersoDoVale({ className }: { className?: string }) {
  return (
    <span className={cn("vale-verso", className)} aria-hidden>
      <span className="font-hand text-[1.7rem] leading-none">Vale</span>
      <span className="font-display text-sm tracking-[0.3em] opacity-80">? ? ?</span>
    </span>
  );
}

export type EstadoDoMonte = "carregando" | "liberado" | "trancado";

export function MonteDePapeis({
  quantos,
  estado,
  rotuloTrancado,
  aoTirar,
  aoTentarTrancado,
}: {
  /** Papéis ainda no monte (vales não abertos). */
  quantos: number;
  /** "carregando": antes de saber o dia; os papéis são só decoração. */
  estado: EstadoDoMonte;
  /** Ex.: "Trancado até 30 de dezembro". */
  rotuloTrancado: string;
  aoTirar: () => void;
  aoTentarTrancado: () => void;
}) {
  if (quantos === 0) return null;
  return (
    <div className="vale-monte">
      {Array.from({ length: quantos }, (_, i) => {
        const estilo = { "--rot": `${ANGULOS[i % ANGULOS.length]}deg`, "--i": i } as CSSProperties;
        if (estado === "carregando") {
          return (
            <span key={i} className="vale-papel" style={estilo} aria-hidden>
              <VersoDoVale />
            </span>
          );
        }
        const liberado = estado === "liberado";
        return (
          <button
            key={i}
            type="button"
            className="vale-papel"
            data-estado={estado}
            style={estilo}
            aria-label={liberado ? "Tirar este vale" : rotuloTrancado}
            onClick={liberado ? aoTirar : aoTentarTrancado}
          >
            <VersoDoVale />
            {liberado ? null : (
              <LockKeyhole aria-hidden className="absolute top-1.5 right-1.5 size-3.5 text-[#f3d9a4]" />
            )}
          </button>
        );
      })}
    </div>
  );
}
