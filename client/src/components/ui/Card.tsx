import { forwardRef, type ComponentPropsWithoutRef } from "react";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends ComponentPropsWithoutRef<"div"> {
  padding?: CardPadding;
  elevated?: boolean;
  hoverEffect?: boolean;
}

const paddingClasses: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
  function Card({ padding = "md", elevated = false, hoverEffect = false, className = "", children, ...props }, ref) {
    return (
      <div
        {...props}
        ref={ref}
        className={[
          "min-w-0 rounded-3xl border border-white/10 bg-[#11130f]/90",
          paddingClasses[padding],
          elevated && "shadow-[0_24px_70px_rgba(0,0,0,0.36)]",
          hoverEffect && "transition-[transform,border-color,box-shadow] duration-300 hover:border-[#C2F527]/30 hover:shadow-[0_18px_45px_rgba(0,0,0,0.28)] motion-safe:hover:-translate-y-1",
          className,
        ].filter(Boolean).join(" ")}
      >
        {children}
      </div>
    );
  },
);

export default Card;
