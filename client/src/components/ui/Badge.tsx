import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type BadgeVariant = "neutral" | "primary" | "success" | "warning" | "error" | "info";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
  icon?: ReactNode;
  dot?: boolean;
}

const styles: Record<BadgeVariant, string> = {
  neutral: "border-white/10 bg-white/5 text-zinc-300",
  primary: "border-[#C2F527]/25 bg-[#C2F527]/10 text-[#C2F527]",
  success: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
  warning: "border-amber-400/20 bg-amber-400/10 text-amber-300",
  error: "border-red-400/20 bg-red-400/10 text-red-300",
  info: "border-sky-400/20 bg-sky-400/10 text-sky-300",
};

export function Badge({ variant = "neutral", icon, dot = false, className = "", children, ...props }: BadgeProps) {
  return (
    <span {...props} className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium leading-4 ${styles[variant]} ${className}`}>
      {dot && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />}
      {icon && <span aria-hidden="true" className="inline-flex shrink-0 items-center [&_svg]:size-3.5">{icon}</span>}
      {children}
    </span>
  );
}

export default Badge;
