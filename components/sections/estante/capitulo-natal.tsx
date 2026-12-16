"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Section } from "@/components/ui/section";
import type { LivroNaEstante } from "@/lib/estante";
import type { Bloqueio } from "@/content/schema";
import { avisoDaTrava, travaDasCartas } from "@/lib/bloqueio";
import { useLidos } from "@/lib/use-lidos";
import { useHoje } from "@/lib/use-hoje";
import { prefereMenosMovimento } from "@/lib/scroll";
import { vibrar } from "@/lib/haptics";
import { explosaoDeCoracoes } from "@/lib/confete";
import { Prateleira } from "./prateleira";
import { DialogoLivro } from "./dialogo-livro";
import { GradeDeCartas } from "./grade-de-cartas";
import { DialogoCarta } from "./dialogo-carta";

/** Tempo da lombada subir antes de o livro abrir (igual à transição do CSS). */
const ATRASO_ABRIR_MS = 320;

type Props = {
  numero: number;
  titulo: string;
  subtitulo: string;
  livros: LivroNaEstante[];
  vazios: { quantidade: number; legenda: string };
  ele: string;
  whatsapp?: string;
  /** Uma carta nova por intervalo; sem ele, nenhuma carta fica trancada. */
  bloqueio?: Bloqueio;
};

export function CapituloNatal({ numero, titulo, subtitulo, livros, vazios, ele, whatsapp, bloqueio }: Props) {
  const ids = useMemo(() => livros.map((l) => l.id), [livros]);
  const { lidos, marcar, ultimaCarta } = useLidos(ids);
  const hoje = useHoje();
  // Com todas abertas não há "próxima carta" para anunciar.
  const restaCarta = livros.some((l) => !lidos.has(l.id));
  const trava = hoje && restaCarta ? travaDasCartas(bloqueio, ultimaCarta, hoje) : null;
  const aviso = trava && bloqueio ? avisoDaTrava(trava, bloqueio.intervaloDias) : null;
  const [puxado, setPuxado] = useState<string | null>(null);
  const [aberto, setAberto] = useState<string | null>(null);
  const [carta, setCarta] = useState<string | null>(null);
  const espera = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(espera.current), []);

  function escolher(id: string) {
    if (puxado) return;
    setPuxado(id);
    vibrar(8);
    if (prefereMenosMovimento()) setAberto(id);
    else espera.current = window.setTimeout(() => setAberto(id), ATRASO_ABRIR_MS);
  }

  function fechar() {
    window.clearTimeout(espera.current);
    setAberto(null);
    setPuxado(null);
  }

  /** Troca o livro aberto pela carta dele. */
  function verCarta(id: string) {
    fechar();
    setCarta(id);
  }

  /** Marca o livro; os corações só saem quando esta carta é a que completa a estante. */
  function terminar(id: string) {
    const novo = !lidos.has(id);
    marcar(id);
    if (novo && lidos.size + 1 === livros.length) void explosaoDeCoracoes();
  }

  const livroAberto = livros.find((l) => l.id === aberto) ?? null;
  const livroDaCarta = livros.find((l) => l.id === carta) ?? null;

  return (
    <Section id="estante" numero={numero} titulo={titulo} subtitulo={subtitulo}>
      <Prateleira livros={livros} lidos={lidos} puxado={puxado} vazios={vazios} aoEscolher={escolher} />
      <p className="mt-6 text-center text-sm text-muted">Toque num livro para tirar da estante.</p>
      <DialogoLivro
        livro={livroAberto}
        lido={livroAberto ? lidos.has(livroAberto.id) : false}
        ele={ele}
        aoFechar={fechar}
        aoVerCarta={verCarta}
      />
      <GradeDeCartas livros={livros} lidos={lidos} trava={trava} aoEscolher={setCarta} />
      <DialogoCarta
        livro={livroDaCarta}
        lido={livroDaCarta ? lidos.has(livroDaCarta.id) : false}
        ele={ele}
        whatsapp={whatsapp}
        aviso={aviso}
        aoTerminar={terminar}
        aoFechar={() => setCarta(null)}
      />
    </Section>
  );
}
