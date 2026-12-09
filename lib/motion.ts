/** Tokens de movimento do design system (docs/design-system.md). */
export const EASE_OUT_SOFT = [0.22, 1, 0.36, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;
export const SPRING_SUAVE = { type: "spring", stiffness: 120, damping: 18 } as const;
export const DUR = { micro: 0.2, medio: 0.55, cinema: 1.4 } as const;
export const STAGGER = 0.08;
