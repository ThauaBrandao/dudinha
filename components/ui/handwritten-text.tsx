import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  /** Inclinação em graus (padrão −2°, ver design system). */
  inclinacao?: number;
};

export function HandwrittenText({ as: Tag = "p", children, className, inclinacao = -2 }: Props) {
  return (
    <Tag
      className={cn("font-hand text-hand text-accent", className)}
      style={{ transform: `rotate(${inclinacao}deg)` }}
    >
      {children}
    </Tag>
  );
}
