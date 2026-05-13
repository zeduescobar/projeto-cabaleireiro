import { InputHTMLAttributes, forwardRef } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, className = "", id, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label htmlFor={id} className="block text-sm font-medium mb-2 text-accent">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={id}
        {...props}
        className={`w-full rounded-xl border border-secondary bg-white px-4 py-3 text-foreground placeholder:text-foreground/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition ${className}`}
      />
    </div>
  )
);
Input.displayName = "Input";
