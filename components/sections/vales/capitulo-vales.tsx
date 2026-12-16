"use client";

import { useState } from "react";
import type { Vale, Vales } from "@/content/schema";
import { Section } from "@/components/ui/section";
import { useHoje } from "@/lib/use-hoje";
import { useVales } from "@/lib/use-vales";
import { formatarDiaEMes } from "@/lib/datas";
import { vibrar } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import {
  avisoDoVale,
  introDosVales,
  proximoVale,
  quantosLiberados,
  situacao,
  subtituloDosVales,
  textoDoStatus,
  type Situacao,
} from "@/lib/vales";
import { MonteDePapeis, type EstadoDoMonte } from "./monte-de-papeis";
import { Carteira, type ItemDaCarteira } from "./carteira";
import { DialogoAviso, DialogoVale } from "./dialogo-vale";

type Props = {
  numero: number;
  vales: Vales;
  whatsapp?: string;
};

export function CapituloVales({ numero, vales, whatsapp }: Props) {
  const { abertos, usados, abrir, usar } = useVales(vales);
  const hoje = useHoje();
  const s = hoje ? situacao(vales, abertos, hoje) : null;
  const [tirado, setTirado] = useState<Vale | null>(null);
  const [aviso, setAviso] = useState<{ titulo: string; texto: string } | null>(null);

  const total = vales.lista.length;
  const posicao = (id: string) => vales.lista.findIndex((item) => item.id === id) + 1;
  const trancadoAte = s?.tipo === "esperando" || s?.tipo === "antes" ? s.abreEm : null;
  const estadoDoMonte: EstadoDoMonte = s === null ? "carregando" : s.tipo === "disponivel" ? "liberado" : "trancado";

  function tirar() {
    const vale = proximoVale(vales, abertos);
    if (!vale) return;
    vibrar(8);
    setTirado(vale);
  }

  function tentarTrancado() {
    if (trancadoAte) setAviso(avisoDoVale(trancadoAte, vales.intervaloDias));
  }

  const itens: ItemDaCarteira[] = [...abertos].reverse().flatMap((id) => {
    const vale = vales.lista.find((item) => item.id === id);
    return vale ? [{ vale, numero: posicao(id), pedidoEm: usados[id] }] : [];
  });

  return (
    <Section id="vales" numero={numero} titulo="Vales" subtitulo={subtituloDosVales(vales.intervaloDias)}>
      <p className="mx-auto -mt-4 mb-10 max-w-[32rem] text-center text-lead text-muted md:-mt-8">
        {introDosVales(total, vales.intervaloDias)}
      </p>
      <MonteDePapeis
        quantos={total - abertos.length}
        estado={estadoDoMonte}
        rotuloTrancado={trancadoAte ? `Trancado até ${formatarDiaEMes(trancadoAte)}` : "Trancado"}
        aoTirar={tirar}
        aoTentarTrancado={tentarTrancado}
      />
      <StatusDosVales s={s} total={total} abertos={abertos.length} liberados={hoje ? quantosLiberados(vales, hoje) : 0} />
      <Carteira itens={itens} whatsapp={whatsapp} aoUsar={(id) => hoje && usar(id, hoje)} />
      <DialogoVale
        vale={tirado}
        numero={tirado ? posicao(tirado.id) : 0}
        total={total}
        aoRevelar={abrir}
        aoFechar={() => setTirado(null)}
      />
      <DialogoAviso aviso={aviso} aoFechar={() => setAviso(null)} />
    </Section>
  );
}

/** Cartão abaixo do monte. Antes de saber o dia, só reserva a altura (sem layout shift). */
function StatusDosVales({
  s,
  total,
  abertos,
  liberados,
}: {
  s: Situacao | null;
  total: number;
  abertos: number;
  liberados: number;
}) {
  const caixa = "mx-auto mt-10 min-h-[8rem] max-w-[26rem] rounded-[16px] px-5 py-4 text-center";
  if (!s) return <div className={caixa} aria-hidden />;
  const { grande, pequeno } = textoDoStatus(s);
  const pct = s.tipo === "disponivel" ? 100 : s.tipo === "esperando" ? s.progresso * 100 : 0;
  return (
    <div className={cn(caixa, "border border-line bg-surface shadow-soft")} aria-live="polite">
      <p className="font-display text-[1.35rem] leading-tight text-strong">{grande}</p>
      {pequeno ? <p className="mt-1 text-sm text-muted">{pequeno}</p> : null}
      {s.tipo === "fim" ? null : (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-soft" aria-hidden>
          <span
            className="block h-full rounded-full bg-[linear-gradient(90deg,var(--heart),var(--gold))] transition-[width] duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
      )}
      <div className="mt-3 flex justify-center gap-1.5" aria-hidden>
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            className={cn(
              "size-2 rounded-full",
              i < abertos
                ? "bg-accent"
                : i < liberados
                  ? "bg-gold shadow-[0_0_0_3px_color-mix(in_srgb,var(--gold)_30%,transparent)]"
                  : "bg-surface-soft",
            )}
          />
        ))}
      </div>
    </div>
  );
}
