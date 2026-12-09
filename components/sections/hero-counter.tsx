"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { m } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Photo } from "@/components/ui/photo";
import { FlipNumber } from "@/components/ui/flip-number";
import { useExperiencia } from "@/components/experience-provider";
import { curiosidades, diferenca, type Partes } from "@/lib/contador";
import { formatarDataLonga, formatarNumero } from "@/lib/datas";
import { useAgora } from "@/lib/use-agora";
import { rolarPara } from "@/lib/scroll";
import { chuvaDeCoracoes } from "@/lib/confete";
import { vibrar } from "@/lib/haptics";
import { EASE_OUT_SOFT } from "@/lib/motion";
import type { FotoInfo } from "@/lib/fotos";

type Props = {
  ela: string;
  ele: string;
  inicio: string;
  foto: FotoInfo | null;
  proximaSecao?: string;
  /** Faixa especial (mesversário, aniversário) mostrada acima do título. */
  aviso?: ReactNode;
};

const UNIDADES: { chave: keyof Partes; singular: string; plural: string }[] = [
  { chave: "anos", singular: "ano", plural: "anos" },
  { chave: "meses", singular: "mês", plural: "meses" },
  { chave: "dias", singular: "dia", plural: "dias" },
  { chave: "horas", singular: "hora", plural: "horas" },
  { chave: "minutos", singular: "minuto", plural: "minutos" },
  { chave: "segundos", singular: "segundo", plural: "segundos" },
];

const entrada = {
  oculto: { opacity: 0, y: 18 },
  visivel: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, delay: 0.15 + i * 0.12, ease: EASE_OUT_SOFT },
  }),
};

export function HeroCounter({ ela, ele, inicio, foto, proximaSecao, aviso }: Props) {
  const { aberto } = useExperiencia();
  // Atrás do portão ninguém vê o contador: só passa a contar quando o presente abre.
  const agora = useAgora(1000, aberto);
  const dataInicio = useMemo(() => new Date(inicio), [inicio]);
  const partes = agora ? diferenca(dataInicio, agora) : null;
  const extras = agora ? curiosidades(dataInicio, agora) : null;
  const toques = useRef<number[]>([]);
  const estado = aberto ? "visivel" : "oculto";

  // Easter egg: 5 toques no nome dela em até 2 s → chuva de corações.
  function tocarNome() {
    const t = Date.now();
    toques.current = [...toques.current.filter((x) => t - x < 2000), t];
    vibrar(6);
    if (toques.current.length >= 5) {
      toques.current = [];
      vibrar([20, 30, 20, 30, 40]);
      void chuvaDeCoracoes();
    }
  }

  // Antes do primeiro ano, "0 anos" só ocupa espaço: a casa dos anos aparece quando chegar a 1.
  const unidades = partes && partes.anos === 0 ? UNIDADES.slice(1) : UNIDADES;

  const resumo = partes
    ? unidades
        .slice(0, 3)
        .map((u) => `${partes[u.chave]} ${partes[u.chave] === 1 ? u.singular : u.plural}`)
        .join(", ")
    : "";

  return (
    <section
      id="capa"
      data-secao="capa"
      aria-labelledby="capa-titulo"
      className="relative isolate flex min-h-svh flex-col overflow-hidden bg-brand-wine-800 text-brand-cream-100"
    >
      {/* Foto de capa com Ken Burns */}
      <div aria-hidden={!foto} className="pausa-no-portao absolute inset-0 -z-10">
        {foto ? (
          <div className="absolute inset-0 will-change-transform motion-safe:animate-ken-burns">
            <Photo foto={foto} alt={`${ela} e ${ele}`} fill priority sizes="100vw" />
          </div>
        ) : (
          <div
            className="absolute inset-0 motion-safe:animate-ken-burns"
            style={{
              background:
                "radial-gradient(60% 45% at 25% 20%, #e0607e 0%, transparent 70%), radial-gradient(55% 40% at 80% 75%, #d4a657aa 0%, transparent 70%), linear-gradient(160deg, #6b1f3a 0%, #8a2b4b 45%, #3a1426 100%)",
            }}
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(20_11_26/0.35)_0%,rgb(20_11_26/0.15)_35%,rgb(42_27_34/0.78)_100%)]" />
      </div>

      <div className="container-page flex flex-1 flex-col items-center justify-center pt-16 pb-28 text-center md:pb-24">
        {aviso}

        <m.p
          custom={0}
          variants={entrada}
          initial="oculto"
          animate={estado}
          className="text-eyebrow font-medium uppercase text-brand-gold-400"
        >
          Desde {formatarDataLonga(inicio)}
        </m.p>

        <m.h1
          id="capa-titulo"
          custom={1}
          variants={entrada}
          initial="oculto"
          animate={estado}
          className="mt-3 font-hand text-[clamp(3.5rem,2rem+8vw,7.5rem)] leading-[0.95] font-semibold text-brand-cream-100 [text-shadow:0_2px_24px_rgb(20_11_26/0.35)]"
          style={{ fontVariationSettings: "normal" }}
        >
          <span onClick={tocarNome} className="cursor-default select-none">
            {ela}
          </span>{" "}
          <span className="text-brand-rose-500">&amp;</span> {ele}
        </m.h1>

        <m.div
          custom={2}
          variants={entrada}
          initial="oculto"
          animate={estado}
          role="timer"
          aria-label={resumo ? `Juntos há ${resumo}` : "Tempo juntos"}
          className="mt-10 flex w-full max-w-3xl flex-wrap justify-center gap-y-6"
        >
          {unidades.map((u) => {
            const v = partes ? partes[u.chave] : null;
            return (
              <div key={u.chave} className="flex w-1/3 flex-col items-center px-1 md:w-auto md:flex-1">
                <FlipNumber
                  valor={v}
                  className="font-display text-[clamp(2.25rem,1.6rem+3vw,3.75rem)] leading-none font-medium"
                />
                <span className="mt-2 text-xs tracking-[0.16em] text-brand-cream-100/80 uppercase">
                  {v === 1 ? u.singular : u.plural}
                </span>
              </div>
            );
          })}
        </m.div>

        <m.div custom={3} variants={entrada} initial="oculto" animate={estado} className="mt-10">
          <p className="font-display text-lead text-brand-cream-100">
            {extras?.dias === 1 ? "É" : "São"}{" "}
            <strong className="font-semibold">{extras ? formatarNumero(extras.dias) : "…"}</strong>{" "}
            {extras?.dias === 1 ? "dia" : "dias"} te amando 💗
          </p>
          {extras ? (
            <ul className="mt-5 flex flex-wrap justify-center gap-2 text-sm text-brand-cream-100/90">
              <li className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                ≈ {formatarNumero(extras.batidas)} batidas do meu coração por você
              </li>
              {extras.finsDeSemana > 0 ? (
                <li className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                  {formatarNumero(extras.finsDeSemana)}{" "}
                  {extras.finsDeSemana === 1 ? "fim de semana juntos" : "fins de semana juntos"}
                </li>
              ) : null}
              {extras.luasCheias > 0 ? (
                <li className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                  {formatarNumero(extras.luasCheias)} {extras.luasCheias === 1 ? "lua cheia" : "luas cheias"}
                </li>
              ) : null}
            </ul>
          ) : null}
        </m.div>
      </div>

      {proximaSecao ? (
        <button
          type="button"
          onClick={() => rolarPara(proximaSecao)}
          className="absolute bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 flex min-h-11 -translate-x-1/2 flex-col items-center gap-0.5 px-4 text-xs tracking-[0.2em] text-brand-cream-100/85 uppercase md:bottom-8"
        >
          <span className="sm:hidden">Role</span>
          <span className="hidden sm:inline">Role para baixo</span>
          <ChevronDown className="size-5 motion-safe:animate-nudge" aria-hidden />
        </button>
      ) : null}
    </section>
  );
}
