import type { ComponentPropsWithoutRef } from "react";

export interface SkeletonProps extends ComponentPropsWithoutRef<"div"> {
  shape?: "text" | "block" | "circle";
  label?: string;
}

const shapes = {
  text: "h-4 w-full rounded-md",
  block: "h-24 w-full rounded-2xl",
  circle: "size-12 rounded-full",
};

export function Skeleton({ shape = "block", label, className = "", ...props }: SkeletonProps) {
  return (
    <div
      {...props}
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`bg-white/[0.07] motion-safe:animate-pulse ${shapes[shape]} ${className}`}
    />
  );
}

export default Skeleton;
