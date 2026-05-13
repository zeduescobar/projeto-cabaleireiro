import { HTMLAttributes } from "react";

type Tone = "primary" | "success" | "warning" | "neutral" | "danger";

interface Props extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

const tones: Record<Tone, string> = {
  primary: "bg-secondary text-accent",
  success: "bg-green-100 text-green-700",
  warning: "bg-amber-100 text-amber-700",
  neutral: "bg-gray-100 text-gray-700",
  danger: "bg-red-100 text-red-700",
};

export function Badge({ tone = "primary", className = "", ...props }: Props) {
  return (
    <span
      {...props}
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${tones[tone]} ${className}`}
    />
  );
}
