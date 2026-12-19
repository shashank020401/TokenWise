import { motion, useReducedMotion } from "motion/react";
import type { TokiMode } from "../../types/toki";
import TokiAvatar from "./TokiAvatar";

export interface TokiTypingProps {
  mode?: TokiMode;
  className?: string;
}

export default function TokiTyping({
  mode = "demo",
  className = "",
}: TokiTypingProps) {
  const reducedMotion = useReducedMotion();
  const label =
    mode === "demo"
      ? "Preparing a sample reply"
      : "Toki is thinking";

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.2 }}
      role="status"
      aria-live="polite"
      className={`flex items-start gap-2.5 ${className}`}
    >
      <div
        aria-hidden="true"
        className="grid size-9 shrink-0 place-items-center rounded-xl border border-white/20 bg-black"
      >
        <TokiAvatar size={34} mood="thinking" />
      </div>

      <div className="min-w-0">
        <p className="mb-1.5 text-xs font-medium text-white">
          Toki
        </p>

        <div className="flex flex-wrap items-center gap-3 rounded-2xl rounded-tl-md border border-white/10 bg-black px-3.5 py-3">
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-1"
          >
            {[0, 1, 2].map((dot) => (
              <motion.span
                key={dot}
                initial={false}
                animate={
                  reducedMotion
                    ? { y: 0, opacity: 1 }
                    : { y: [0, -3, 0], opacity: [0.45, 1, 0.45] }
                }
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.9,
                        delay: dot * 0.14,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                className="size-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,.3)]"
              />
            ))}
          </div>

          <span className="text-xs leading-5 text-white">
            {label}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
