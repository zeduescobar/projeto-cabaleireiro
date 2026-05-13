import { ButtonHTMLAttributes, forwardRef } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-accent shadow-soft",
  secondary:
    "bg-secondary text-foreground hover:bg-[#ecdfd0]",
  outline:
    "border border-primary text-accent hover:bg-secondary",
  ghost: "text-accent hover:bg-secondary",
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", fullWidth, className = "", ...props }, ref) => (
    <button
      ref={ref}
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3 font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
        fullWidth ? "w-full" : ""
      } ${variants[variant]} ${className}`}
    />
  )
);
Button.displayName = "Button";
