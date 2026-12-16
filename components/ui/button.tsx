import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  [
    "inline-flex select-none items-center justify-center gap-2 rounded-full font-medium",
    "transition-[background-color,color,box-shadow,transform] duration-200 ease-out-soft",
    "active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:size-[1.15em] [&_svg]:shrink-0",
  ],
  {
    variants: {
      variante: {
        primary: "bg-accent text-on-accent shadow-soft hover:bg-accent-hover",
        soft: "bg-surface-soft text-strong hover:brightness-[0.97]",
        ghost: "text-strong hover:bg-surface-soft/70",
        paper: "bg-paper text-brand-ink-900 shadow-paper hover:brightness-[0.98]",
        // Contorno creme para seções sempre noturnas (o final), em qualquer tema.
        noturno: "text-brand-cream-100 ring-1 ring-brand-cream-100/30 hover:bg-white/10",
      },
      tamanho: {
        sm: "min-h-11 px-4 text-sm",
        md: "min-h-12 px-6 text-base",
        lg: "min-h-14 px-8 text-lg",
        icon: "size-11",
      },
    },
    defaultVariants: { variante: "primary", tamanho: "md" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variante, tamanho, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variante, tamanho }), className)}
      {...props}
    />
  );
});
