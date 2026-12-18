import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

const variants: Record<ButtonVariant, string> = {
  primary: "border-transparent bg-[#C2F527] text-[#10120e] hover:bg-[#d5ff63] hover:shadow-[0_0_28px_rgba(194,245,39,0.20)]",
  secondary: "border-white/15 bg-white/[0.025] text-white hover:border-[#C2F527]/50 hover:bg-[#C2F527]/5 hover:text-[#C2F527]",
  ghost: "border-transparent bg-transparent text-zinc-300 hover:bg-white/5 hover:text-white",
  danger: "border-red-500/25 bg-red-500/10 text-red-300 hover:border-red-400/60 hover:bg-red-500/15",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-xs",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-6 py-3 text-sm",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      children,
      variant = "primary",
      size = "md",
      loading = false,
      loadingText,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = "",
      type = "button",
      ...props
    },
    ref,
  ) {
    return (
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={[
          "inline-flex items-center justify-center gap-2 rounded-full border font-sans font-semibold leading-5 transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527] disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none motion-safe:active:scale-[0.98]",
          variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className,
        ].filter(Boolean).join(" ")}
      >
        {loading ? <LoaderCircle aria-hidden="true" className="size-4 shrink-0 motion-safe:animate-spin" /> : leftIcon}
        {loading && loadingText ? loadingText : children}
        {!loading && rightIcon}
      </button>
    );
  },
);

export default Button;
