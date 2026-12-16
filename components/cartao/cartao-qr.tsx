"use client";

import { useEffect, useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ehEnderecoPublicado, svgDoQr, urlDoSite } from "@/lib/qr";

type Props = { ela: string; frase: string };

/**
 * Cartão de 100 × 140 mm (cabe no box). Tudo medido em cqw: na impressão 1cqw = 1 mm,
 * na prévia da tela o cartão encolhe junto. Cores fixas (valem também no modo noite).
 * O container é o invólucro sem padding: cqw mede a caixa de conteúdo do container.
 */
function Cartao({ ela, frase, svg }: Props & { svg: string | null }) {
  return (
    <div className="[container-type:inline-size]">
      <div className="cartao-qr relative flex aspect-[100/140] flex-col items-center bg-[#fbf6ee] px-[9cqw] pt-[11cqw] text-center text-[#2a1b22] [print-color-adjust:exact]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-[4cqw] border-[0.6cqw] border-double border-[#c99a4a]"
        />
        <svg
          viewBox="0 0 120 16"
          aria-hidden
          className="w-[30cqw] text-[#d4a657]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        >
          <path d="M2 8h44M74 8h44" />
          <path d="M60 2l6 6-6 6-6-6z" fill="currentColor" />
        </svg>
        <p className="font-hand mt-[4cqw] text-[11cqw] leading-none text-[#6b1f3a]">Para {ela}</p>
        <p className="font-display mt-[4cqw] text-[5.4cqw] leading-snug text-[#2a1b22] italic">
          {frase}
        </p>
        <div className="mt-auto mb-[3cqw] w-[50cqw]">
          {svg ? (
            <div
              className="aspect-square [&>svg]:block [&>svg]:size-full"
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          ) : (
            <div className="aspect-square bg-white" />
          )}
        </div>
        <p className="mb-[11cqw] text-[3.6cqw] tracking-[0.14em] text-[#6e5560] uppercase">
          aponte a câmera do celular
        </p>
      </div>
    </div>
  );
}

export function CartaoQr({ ela, frase }: Props) {
  // A origem só existe no navegador: é o endereço em que a página foi aberta.
  const [origem, setOrigem] = useState<string | null>(null);
  useEffect(() => setOrigem(window.location.origin), []);

  const url = origem ? urlDoSite(origem) : null;
  const svg = useMemo(() => (url ? svgDoQr(url) : null), [url]);
  const publicado = origem ? ehEnderecoPublicado(origem) : true;

  return (
    <>
      <style>
        {
          "@page { size: A4 landscape; margin: 10mm; } @media print { html, body { background: #fff !important; } }"
        }
      </style>

      <main className="container-page flex flex-col items-center gap-6 py-12 print:hidden">
        <div className="max-w-prose text-center">
          <h1 className="text-h1 font-medium">Cartão do presente</h1>
          <p className="text-muted mt-3">
            Abra esta página no endereço publicado, clique em Imprimir e recorte.
          </p>
          {url ? (
            <p className="text-muted mt-2 text-sm">
              O QR abre: <span className="text-strong font-medium break-all">{url}</span>
            </p>
          ) : null}
        </div>

        {!publicado ? (
          <p
            role="alert"
            className="border-error bg-surface text-lead text-error max-w-xl rounded-2xl border-2 px-6 py-5 text-center font-medium"
          >
            Isso ainda não é o site publicado. Publique antes de imprimir.
          </p>
        ) : null}

        <Button onClick={() => window.print()}>
          <Printer aria-hidden />
          Imprimir
        </Button>

        <div className="shadow-paper w-[min(100mm,100%)]">
          <Cartao ela={ela} frase={frase} svg={svg} />
        </div>
        <p className="text-muted text-center text-sm">
          Sai uma folha A4 deitada com dois cartões de 10 × 14 cm.
        </p>
      </main>

      {/* Só isso vai para o papel: dois cartões lado a lado, com linha de corte tracejada. */}
      <div
        aria-hidden
        className="hidden print:flex print:h-[190mm] print:items-center print:justify-center print:gap-[12mm]"
      >
        {[0, 1].map((i) => (
          <div
            key={i}
            className="w-[100mm] shrink-0 outline-[0.3mm] outline-offset-0 outline-[#b9a89a] outline-dashed"
          >
            <Cartao ela={ela} frase={frase} svg={svg} />
          </div>
        ))}
      </div>
    </>
  );
}
