import type { Vale } from "@/content/schema";
import { Button, buttonVariants } from "@/components/ui/button";
import { formatarDiaEMes } from "@/lib/datas";
import { linkDoVale, rotuloDoCarimbo } from "@/lib/vales";
import { Bilhete } from "./bilhete";

export type ItemDaCarteira = { vale: Vale; numero: number; pedidoEm?: string };

/** Vales abertos, do mais novo para o mais antigo. "Quero usar" avisa no WhatsApp e carimba (menos os que repetem). */
export function Carteira({
  itens,
  whatsapp,
  aoUsar,
}: {
  itens: ItemDaCarteira[];
  whatsapp?: string;
  aoUsar: (id: string) => void;
}) {
  return (
    <div className="mt-20 md:mt-28">
      <div className="mb-8 text-center">
        <h3 id="vales-carteira" className="text-h2 font-medium">
          Na sua carteira
        </h3>
        <p className="mt-2 text-muted">Quando quiser usar um, é só apertar o botão que eu fico sabendo.</p>
      </div>
      {itens.length === 0 ? (
        <p className="text-center font-hand text-[1.6rem] leading-tight text-muted">Ainda vazia. Por pouco tempo.</p>
      ) : (
        <ul aria-labelledby="vales-carteira" className="mx-auto flex max-w-[60rem] flex-wrap justify-center gap-x-6 gap-y-8">
          {itens.map(({ vale, numero, pedidoEm }) => (
            <li key={vale.id} className="flex w-[min(100%,29rem)] flex-col gap-3">
              <Bilhete vale={vale} numero={numero} carimbo={pedidoEm ? rotuloDoCarimbo(pedidoEm) : undefined} />
              <div className="flex min-h-11 items-center justify-end gap-3 text-sm text-muted">
                {pedidoEm ? (
                  <span>Pedido em {formatarDiaEMes(pedidoEm)}. Agora é comigo.</span>
                ) : (
                  <BotaoUsar vale={vale} whatsapp={whatsapp} aoUsar={aoUsar} />
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BotaoUsar({ vale, whatsapp, aoUsar }: { vale: Vale; whatsapp?: string; aoUsar: (id: string) => void }) {
  const nome = `Quero usar o Vale ${vale.titulo}`;
  const conteudo = (
    <>
      Quero usar <span aria-hidden>💌</span>
    </>
  );
  if (!whatsapp) {
    return (
      <Button tamanho="sm" aria-label={nome} onClick={() => aoUsar(vale.id)}>
        {conteudo}
      </Button>
    );
  }
  return (
    <a
      href={linkDoVale(whatsapp, vale)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={nome}
      onClick={() => aoUsar(vale.id)}
      className={buttonVariants({ variante: "primary", tamanho: "sm" })}
    >
      {conteudo}
    </a>
  );
}
