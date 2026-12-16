import { LockKeyhole } from "lucide-react";
import type { LivroNaEstante } from "@/lib/estante";
import { linhaDaTrava, type Trava } from "@/lib/bloqueio";
import { formatarDiaEMes } from "@/lib/datas";
import { cn } from "@/lib/cn";
import { SeloDeCera } from "@/components/ui/selo-de-cera";

export type EstadoEnvelope = "lacrada" | "abrindo" | "aberta";

/** Envelope em camadas: fundo, carta espiando, bolso (::after), aba e selo de cera. */
export function Envelope({ estado, className }: { estado: EstadoEnvelope; className?: string }) {
  return (
    <span className={cn("env", className)} data-estado={estado} aria-hidden>
      <span className="env-espiando" />
      <span className="env-aba" />
      <SeloDeCera quebrado={estado !== "lacrada"} className="top-[58%] left-1/2 z-[4] aspect-square w-[34%]" />
    </span>
  );
}

export function textoDoProgresso(lidos: number, total: number): string {
  if (lidos === 0) return `Nenhum livro terminado ainda. As ${total} cartas estão lacradas.`;
  if (lidos >= total) return `Os ${total} livros terminados. Todas as cartas abertas ♥`;
  return `${lidos} de ${total} livros terminados.`;
}

export function GradeDeCartas({
  livros,
  lidos,
  trava,
  aoEscolher,
}: {
  livros: LivroNaEstante[];
  lidos: ReadonlySet<string>;
  /** Até quando as cartas ainda não abertas ficam trancadas (null: uma carta nova já pode abrir). */
  trava: Trava | null;
  aoEscolher: (id: string) => void;
}) {
  const total = livros.length;
  const terminados = livros.filter((l) => lidos.has(l.id)).length;
  const trancadaAte = trava ? formatarDiaEMes(trava.abreEm) : null;

  return (
    <div className="mt-20 md:mt-28">
      <div className="mb-8 text-center">
        <h3 className="text-h2 font-medium">Uma carta para cada livro</h3>
        <p className="mt-2 text-muted">Cada uma fica lacrada até a última página. Sem spoiler, prometo.</p>
      </div>

      <div className="mx-auto mb-9 max-w-[30rem] text-center">
        <div className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${total}, 1fr)` }} aria-hidden>
          {livros.map((l, i) => (
            <span
              key={l.id}
              className={cn(
                "h-2 rounded-full transition-colors duration-500",
                i < terminados ? "bg-[linear-gradient(90deg,var(--gold),#b8873a)]" : "bg-accent/15",
              )}
            />
          ))}
        </div>
        <p className="mt-3 text-sm text-muted" aria-live="polite">
          {textoDoProgresso(terminados, total)}
        </p>
        {trava ? <p className="mt-1 text-sm text-muted">{linhaDaTrava(trava)}</p> : null}
      </div>

      <ul className="envelopes">
        {livros.map((l) => {
          const aberta = lidos.has(l.id);
          const estado = aberta ? "aberta" : trancadaAte ? `trancada até ${trancadaAte}` : "lacrada";
          return (
            <li key={l.id} className="flex">
              <button
                type="button"
                className="env-item"
                aria-label={`Carta: abra quando terminar ${l.titulo} (${estado})`}
                onClick={() => aoEscolher(l.id)}
              >
                <Envelope estado={aberta ? "aberta" : "lacrada"} />
                <span className="flex flex-col leading-tight">
                  <small className="inline-flex items-center gap-1 font-hand text-[1.1rem] text-muted">
                    abra quando terminar
                    {!aberta && trancadaAte ? <LockKeyhole aria-hidden className="size-[0.9em] shrink-0" /> : null}
                  </small>
                  <strong className="font-display text-base font-medium text-strong">{l.titulo}</strong>
                  {aberta ? (
                    <span className="mt-1 text-[0.75rem] tracking-[0.1em] text-gold-text uppercase">✓ aberta</span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
