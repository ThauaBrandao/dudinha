import { encode } from "uqr";
import jsQR from "jsqr";
import { ehEnderecoPublicado, svgDoQr, urlDoSite } from "@/lib/qr";

describe("urlDoSite", () => {
  it("leva para o começo do site, com ou sem barra", () => {
    expect(urlDoSite("https://nossa-historia.vercel.app")).toBe("https://nossa-historia.vercel.app/");
    expect(urlDoSite("https://nossa-historia.vercel.app/")).toBe("https://nossa-historia.vercel.app/");
  });
});

describe("ehEnderecoPublicado", () => {
  it.each(["https://nossa-historia.vercel.app", "https://meudominio.com.br"])("aceita %s", (origem) => {
    expect(ehEnderecoPublicado(origem)).toBe(true);
  });

  it.each([
    "http://localhost:3000",
    "https://localhost",
    "http://127.0.0.1:3000",
    "http://192.168.0.5:3000",
    "https://10.0.0.2",
    "https://[::1]:3000",
    "https://notebook.local",
    "http://exemplo.com",
    "não é endereço",
  ])("recusa %s", (origem) => {
    expect(ehEnderecoPublicado(origem)).toBe(false);
  });
});

describe("QR", () => {
  it("decodifica de volta para o endereço do site", () => {
    const url = "https://nossa-historia.vercel.app/";
    const { data } = encode(url, { ecc: "M", border: 4 });
    const escala = 8;
    const lado = data.length * escala;
    const pixels = new Uint8ClampedArray(lado * lado * 4);
    for (let y = 0; y < lado; y++) {
      for (let x = 0; x < lado; x++) {
        const cor = data[Math.floor(y / escala)]![Math.floor(x / escala)] ? 0 : 255;
        const i = (y * lado + x) * 4;
        pixels[i] = cor;
        pixels[i + 1] = cor;
        pixels[i + 2] = cor;
        pixels[i + 3] = 255;
      }
    }
    expect(jsQR(pixels, lado, lado)?.data).toBe(url);
  });

  it("sai como SVG", () => {
    expect(svgDoQr("https://nossa-historia.vercel.app/").startsWith("<svg")).toBe(true);
  });
});
