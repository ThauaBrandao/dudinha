import type { SVGProps } from "react";

/** Coração desenhado à mão (traço levemente irregular). */
export function HeartIcon({ preenchido = true, ...props }: SVGProps<SVGSVGElement> & { preenchido?: boolean }) {
  return (
    <svg viewBox="0 0 32 30" aria-hidden focusable="false" {...props}>
      <path
        d="M16.2 28.1C10.4 23.6 2.3 17.9 2.1 10.3 1.9 5.4 5.6 2 9.6 2.2c2.9.1 5 1.9 6.5 4.3 1.6-2.6 3.8-4.4 6.8-4.4 4.2 0 7.3 3.6 7 8.3-.4 7.4-8.2 13.1-13.7 17.7Z"
        fill={preenchido ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={preenchido ? 0 : 1.8}
        strokeLinejoin="round"
      />
    </svg>
  );
}
