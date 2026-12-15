import Image from "next/image";
import type { FotoInfo } from "@/lib/fotos";
import { cn } from "@/lib/cn";
import { HeartIcon } from "./heart-icon";

type Props = {
  foto: FotoInfo | null;
  alt: string;
  sizes: string;
  className?: string;
  /** Preenche o contêiner pai (que precisa ter position e tamanho). */
  fill?: boolean;
  priority?: boolean;
  /** Proporção do placeholder quando não há foto e não é fill (largura/altura). */
  proporcao?: number;
};

/**
 * Foto otimizada com blur, ou um placeholder delicado quando ainda não há foto.
 * Nunca usa foto de banco de imagens.
 *
 * `unoptimized`: o `npm run fotos` já gera o WebP final (sem EXIF, máx. 1920 px). O otimizador
 * do next/image recomprimia em AVIF de qualidade efetiva ~47, a terceira perda depois do
 * WhatsApp e do script, e borrava cabelo e pele. Por isso `sizes` não gera srcset.
 */
export function Photo({ foto, alt, sizes, className, fill, priority, proporcao = 4 / 5 }: Props) {
  if (!foto) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex items-center justify-center overflow-hidden bg-gradient-to-br from-brand-blush-200 via-brand-cream-100 to-[#f3e3cf]",
          fill ? "absolute inset-0" : "w-full",
          className,
        )}
        style={fill ? undefined : { aspectRatio: String(proporcao) }}
      >
        <HeartIcon className="w-1/5 max-w-16 min-w-8 text-brand-rose-500/45" />
      </div>
    );
  }

  if (fill) {
    return (
      <Image
        src={foto.src}
        alt={alt}
        fill
        unoptimized
        sizes={sizes}
        priority={priority}
        placeholder="blur"
        blurDataURL={foto.blurDataURL}
        className={cn("object-cover", className)}
      />
    );
  }

  return (
    <Image
      src={foto.src}
      alt={alt}
      width={foto.width}
      height={foto.height}
      unoptimized
      sizes={sizes}
      priority={priority}
      placeholder="blur"
      blurDataURL={foto.blurDataURL}
      className={cn("h-auto w-full", className)}
    />
  );
}
