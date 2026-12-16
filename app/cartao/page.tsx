import type { Metadata } from "next";
import { conteudo } from "@/content";
import { CartaoQr } from "@/components/cartao/cartao-qr";

// Fora do portão e sem link no site: ele abre digitando o endereço. O noindex vem do layout.
export const metadata: Metadata = { title: "Cartão do presente" };

export default function PaginaCartao() {
  return (
    <CartaoQr
      ela={conteudo.casal.ela}
      frase={conteudo.estante?.cartao.frase ?? "Esse presente tem mais uma parte."}
    />
  );
}
