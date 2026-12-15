import { render, screen } from "@testing-library/react";
import { Photo } from "@/components/ui/photo";

const foto = {
  src: "/fotos/teste.webp",
  width: 1200,
  height: 1500,
  blurDataURL: "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==",
};

describe("Photo", () => {
  // O `npm run fotos` já gera o WebP final. Passar de novo pelo otimizador do next/image
  // (AVIF com qualidade efetiva ~47) era uma terceira compressão e borrava cabelo e pele.
  it.each([
    ["com largura e altura", false],
    ["preenchendo o contêiner", true],
  ])("serve o arquivo gerado como está, sem recomprimir (%s)", (_, fill) => {
    render(
      <div style={{ position: "relative", width: 400, height: 500 }}>
        <Photo foto={foto} alt="Nós dois" sizes="100vw" fill={fill} />
      </div>,
    );
    const img = screen.getByAltText("Nós dois");
    expect(img).toHaveAttribute("src", "/fotos/teste.webp");
    expect(img).not.toHaveAttribute("srcset");
  });
});
