import { motion, useReducedMotion } from "motion/react";
import { RotateCcw, X } from "lucide-react";
import type { TokiMode, TokiStatus } from "../../types/toki";
import TokiAvatar from "./TokiAvatar";

export interface TokiHeaderProps {
  mode?: TokiMode;
  status?: TokiStatus;
  onClose: () => void;
  onReset: () => void;
  canReset?: boolean;
  headingId?: string;
}

const iconButton =
  "grid size-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.035] text-white transition hover:border-white/35 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-white/10 disabled:hover:bg-white/[0.035] disabled:hover:text-white";

export default function TokiHeader({
  mode = "demo",
  status = "idle",
  onClose,
  onReset,
  canReset = true,
  headingId = "toki-window-title",
}: TokiHeaderProps) {
  const reducedMotion = useReducedMotion();
  const thinking = status === "sending";
  const failed = status === "error";

  const statusText = failed
    ? "Reply unavailable"
    : thinking
      ? mode === "demo"
        ? "Preparing sample reply"
        : "Responding…"
      : mode === "demo"
        ? "Local demo"
        : "Ready to chat";

  return (
    <header className="relative isolate shrink-0 overflow-hidden border-b border-white/10 bg-black px-3 py-3 sm:px-4 sm:py-4">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(255,255,255,0.10),transparent_65%)]"
      />

      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        {/* Original Toki mascot */}
        <div className="relative grid size-14 shrink-0 place-items-center rounded-2xl border border-white/20 bg-black/80 shadow-[0_0_20px_rgba(255,255,255,.08)]">
          <TokiAvatar
            size={52}
            mood={thinking ? "thinking" : "idle"}
            animated
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2
            id={headingId}
            className="truncate font-display text-lg font-semibold leading-tight tracking-tight text-white"
          >
            Toki
          </h2>
          <p className="mt-0.5 truncate text-[11px] leading-4 text-white sm:text-xs">
            TokenWise AI Buddy
          </p>
          <div
            role="status"
            aria-live="polite"
            className="mt-1.5 flex items-center gap-1.5"
          >
            <motion.span
              aria-hidden="true"
              initial={false}
              animate={thinking && !reducedMotion ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
              transition={thinking && !reducedMotion ? { duration: 1.1, repeat: Infinity } : { duration: 0 }}
              className={`size-1.5 shrink-0 rounded-full ${failed ? "border border-white" : "bg-white"}`}
            />
            <span className="truncate font-mono text-[10px] text-white">
              {statusText}
            </span>
          </div>
        </div>

        {/* Conversation controls */}
        <div className="flex shrink-0 items-center gap-1.5">
          <motion.button
            type="button"
            title="Start a new conversation"
            aria-label="Start a new conversation"
            disabled={!canReset}
            onClick={onReset}
            whileHover={reducedMotion || !canReset ? undefined : { y: -2 }}
            whileTap={reducedMotion || !canReset ? undefined : { scale: 0.94 }}
            className={iconButton}
          >
            <RotateCcw size={17} aria-hidden="true" />
          </motion.button>

          <motion.button
            type="button"
            title="Close chat"
            aria-label="Close Toki chat"
            onClick={onClose}
            whileHover={reducedMotion ? undefined : { y: -2 }}
            whileTap={reducedMotion ? undefined : { scale: 0.94 }}
            className={iconButton}
          >
            <X size={19} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </header>
  );
}
