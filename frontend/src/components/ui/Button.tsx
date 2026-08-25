import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}

const VARIANTS: Record<string, string> = {
  primary: "bg-ink-900 text-paper-50 hover:bg-ink-800 disabled:bg-ink-300",
  secondary: "bg-white text-ink-900 border border-line-300 hover:bg-paper-100",
  ghost: "text-ink-700 hover:bg-paper-100",
  danger: "bg-status-bad text-white hover:bg-status-bad/90",
};

const SIZES: Record<string, string> = {
  sm: "text-xs px-2.5 py-1.5 rounded-md",
  md: "text-sm px-4 py-2.5 rounded-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", className, ...props }, ref) => (
    <button
      ref={ref}
      className={clsx(
        "font-medium transition-colors inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-60",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = "Button";
