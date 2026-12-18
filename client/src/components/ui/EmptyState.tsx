import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Inbox } from "lucide-react";
import Card from "./Card";

export interface EmptyStateProps extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  title: string;
  heading?: "h1" | "h2";
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ heading: Heading = "h2", title, description, icon, action, className = "", ...props }: EmptyStateProps) {
  return (
    <Card {...props} padding="lg" className={`flex flex-col items-center py-12 text-center sm:py-16 ${className}`}>
      <div aria-hidden="true" className="grid size-16 place-items-center rounded-2xl border border-[#C2F527]/20 bg-[#C2F527]/8 text-[#C2F527] [&_svg]:size-7">
        {icon ?? <Inbox />}
      </div>
      <Heading className="mt-5 font-display text-xl font-semibold text-white">{title}</Heading>
      {description && <p className="mt-2 max-w-sm text-sm leading-7 text-zinc-400">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </Card>
  );
}

export default EmptyState;
