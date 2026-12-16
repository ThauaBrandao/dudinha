import type { CSSProperties } from "react";
import type { LivroNaEstante } from "@/lib/estante";
import { ArteTronoDeVidro, FatiaTronoDeVidro } from "./arte-trono-de-vidro";

/** Alturas em --u: o box é mais alto que a lombada padrão; capa dura ganha um pouco mais. */
const ALTURA_TDV = 230;
const ALTURA_PADRAO = 206;
const EXTRA_CAPA_DURA = 12;

export function alturaDaLombada(l: LivroNaEstante): number {
  if (l.arte === "trono-de-vidro") return ALTURA_TDV;
  if (l.arte === "quarta-asa") return 236;
  return ALTURA_PADRAO + (l.capaDura ? EXTRA_CAPA_DURA : 0);
}

/** Dragão em voo, em silhueta, como o da lombada da Quarta Asa. */
function Dragao({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={className} aria-hidden fill="currentColor">
      <path d="M17 18C16 11 12 6 6 2c6 1 11 3 14 7 1-3 3-5 6-7 0 4-1 7-2 10 3-2 6-3 9-3-3 3-6 6-8 9z" />
      <path d="M22 19c2-7 7-13 15-18-1 4-3 7-4 9 3-1 7-1 11 0-4 2-7 4-9 6 3 0 6 1 8 3-6 0-12 1-17 3z" />
      <path d="M2 22l5-3c1.5-.6 3-.5 4 0l1-1c3 1 6 1 9 1 4 0 7 2 10 5 3 3 7 6 12 7 3 0 4-2 3-4 2 2 2 6-2 7-5 1-10-2-14-5-3-2-6-3-10-3s-7-2-9-3l-3 1z" />
      <path d="M9 19 7 15l3 3zM18 25l-2 5 2-1zm6 1-1 5 2-1z" />
    </svg>
  );
}

function Lombada({
  livro,
  lido,
  puxado,
  arteId,
  aoEscolher,
}: {
  livro: LivroNaEstante;
  lido: boolean;
  puxado: boolean;
  arteId: string;
  aoEscolher: (id: string) => void;
}) {
  const h = alturaDaLombada(livro);
  const estilo = { "--w": livro.espessura, "--h": h, "--cor": livro.cor } as CSSProperties;
  return (
    <button
      type="button"
      className="lombada"
      style={estilo}
      data-id={livro.id}
      data-puxado={puxado || undefined}
      data-lido={lido || undefined}
      aria-label={`${livro.titulo}${lido ? ", lido" : ""}. Tirar da estante`}
      onClick={() => aoEscolher(livro.id)}
    >
      <span className="lombada-fita" aria-hidden />
      {livro.arte === "trono-de-vidro" ? (
        <span className="lombada-miolo" aria-hidden>
          <FatiaTronoDeVidro id={arteId} x={livro.deslocamento} largura={livro.espessura} altura={h} />
          <span className="lombada-tdv-rodape">
            <span className="lombada-tdv-numero">{livro.posicao}</span>
            <span className="lombada-tdv-titulo">{livro.titulo}</span>
          </span>
        </span>
      ) : livro.arte === "quarta-asa" ? (
        <span className="lombada-miolo lombada-qa" aria-hidden>
          <span className="lombada-qa-autora">
            <span>Rebecca</span>
            <span>Yarros</span>
          </span>
          <Dragao className="lombada-qa-dragao" />
          <span className="lombada-qa-titulo">
            {livro.titulo.split(" ").map((palavra, i) => (
              <span key={i}>{palavra}</span>
            ))}
          </span>
        </span>
      ) : (
        <span className="lombada-miolo lombada-padrao" aria-hidden>
          <span className="lombada-titulo-vertical">{livro.titulo}</span>
          {livro.totalNoGrupo > 1 ? <span className="lombada-tdv-numero">{livro.posicao}</span> : null}
        </span>
      )}
    </button>
  );
}

type Grupo = { nome: string; estojo: boolean; livros: LivroNaEstante[] };

function agrupar(livros: LivroNaEstante[]): Grupo[] {
  const grupos: Grupo[] = [];
  for (const l of livros) {
    const ultimo = grupos.at(-1);
    if (ultimo && ultimo.nome === l.grupo) ultimo.livros.push(l);
    else grupos.push({ nome: l.grupo, estojo: l.estojo, livros: [l] });
  }
  return grupos;
}

export function Prateleira({
  livros,
  lidos,
  puxado,
  vazios,
  aoEscolher,
}: {
  livros: LivroNaEstante[];
  lidos: ReadonlySet<string>;
  puxado: string | null;
  vazios: { quantidade: number; legenda: string };
  aoEscolher: (id: string) => void;
}) {
  const grupos = agrupar(livros);
  return (
    <div className="flex justify-center">
      <div className="estante">
        {grupos.map((g, i) =>
          g.livros[0]?.arte === "trono-de-vidro" ? (
            <ArteTronoDeVidro key={g.nome} id={`arte-tdv-${i}`} largura={g.livros[0].larguraDoGrupo} altura={ALTURA_TDV} />
          ) : null,
        )}
        <div className="estante-fileira">
          {grupos.map((g, i) => (
            <div key={g.nome} className={g.estojo ? "estante-grupo estante-estojo" : "estante-grupo"}>
              {g.livros.map((l) => (
                <Lombada
                  key={l.id}
                  livro={l}
                  lido={lidos.has(l.id)}
                  puxado={puxado === l.id}
                  arteId={`arte-tdv-${i}`}
                  aoEscolher={aoEscolher}
                />
              ))}
              <span className="estante-legenda">{g.nome}</span>
            </div>
          ))}
          {vazios.quantidade > 0 ? (
            <div className="estante-grupo">
              {Array.from({ length: vazios.quantidade }, (_, i) => (
                <span key={i} data-vazio className="estante-vazio" aria-hidden>
                  +
                </span>
              ))}
              <span className="estante-legenda-alto">
                {vazios.legenda}
                <svg
                  viewBox="0 0 24 28"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  aria-hidden
                  className="mt-1 ml-auto block h-6 w-5"
                  style={{ marginRight: "calc(14 * var(--u))" }}
                >
                  <path d="M6 2c6 4 9 11 9 22" />
                  <path d="M10 19l5 6 4-7" />
                </svg>
              </span>
            </div>
          ) : null}
        </div>
        <div className="estante-prateleira" />
      </div>
    </div>
  );
}
