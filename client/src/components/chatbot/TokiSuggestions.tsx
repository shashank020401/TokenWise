import type { PointerEvent } from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Sparkles,
  ArrowUpRight,
  TrendingDown,
  Cpu,
  Database,
  Layers3,
  GitBranch,
  ChartNoAxesCombined,
} from "lucide-react";

import { TOKI_SUGGESTIONS } from "../../data/tokiSuggestions";

import type { TokiSuggestion } from "../../types/toki";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface TokiSuggestionsProps {
  onSelect: (prompt: string) => void;
  disabled?: boolean;
  className?: string;
}

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const suggestionIcons = {
  "reduce-costs": TrendingDown,
  "compare-models": Cpu,
  "explain-caching": Database,
  "batch-processing": Layers3,
  "smart-routing": GitBranch,
  "understand-results": ChartNoAxesCombined,
};

const ease = [0.22, 1, 0.36, 1] as const;

/* ====================================================== */
/* SUGGESTION CARD                                        */
/* ====================================================== */

interface SuggestionCardProps {
  suggestion: TokiSuggestion;
  index: number;
  disabled: boolean;
  onSelect: (prompt: string) => void;
}

const SuggestionCard = ({
  suggestion,
  index,
  disabled,
  onSelect,
}: SuggestionCardProps) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 220,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 220,
    damping: 22,
  });

  const Icon =
    suggestionIcons[
      suggestion.id as keyof typeof suggestionIcons
    ] ?? Sparkles;

  const handlePointerMove = (
    event: PointerEvent<HTMLButtonElement>
  ) => {
    if (
      reduceMotion ||
      disabled ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const bounds =
      event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - bounds.left) / bounds.width;

    const y =
      (event.clientY - bounds.top) / bounds.height;

    rotateX.set((0.5 - y) * 10);
    rotateY.set((x - 0.5) * 10);
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      className="min-w-0"
      style={{ perspective: 700 }}
    >
      <motion.button
        type="button"
        disabled={disabled}
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 10,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.35,
          delay: reduceMotion ? 0 : index * 0.045,
          ease,
        }}
        whileHover={
          reduceMotion || disabled
            ? undefined
            : { y: -3 }
        }
        whileTap={
          reduceMotion || disabled
            ? undefined
            : { scale: 0.97 }
        }
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        onBlur={resetTilt}
        onClick={() => onSelect(suggestion.prompt)}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="
          group relative isolate flex min-h-[112px]
          w-full cursor-pointer flex-col items-start
          justify-between overflow-hidden rounded-2xl
          border border-border bg-linear-to-br
          from-surface to-background p-3 text-left
          transition-colors duration-300
          hover:border-primary/30
          focus-visible:outline-2
          focus-visible:outline-offset-2
          focus-visible:outline-primary
          disabled:cursor-not-allowed
          disabled:opacity-40
        "
      >
        {/* Ambient glow */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute -top-10
            -right-10 -z-10 size-28 rounded-full
            bg-primary/10 opacity-0 blur-2xl
            transition-opacity duration-300
            group-hover:opacity-100
            group-focus-visible:opacity-100
          "
        />

        {/* Technical grid */}

        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute inset-0
            -z-10 opacity-30
            bg-[linear-gradient(#ffffff06_1px,transparent_1px),linear-gradient(90deg,#ffffff06_1px,transparent_1px)]
            [background-size:16px_16px]
            [mask-image:linear-gradient(to_bottom_right,black,transparent)]
          "
        />

        {/* Icon and arrow */}

        <div className="flex w-full items-start justify-between gap-2">
          <div
            className="
              relative flex size-9 items-center
              justify-center rounded-xl
              border border-primary/15
              bg-primary/5 text-primary
              shadow-[0_3px_0_#00000040]
              transition-all duration-300
              group-hover:border-primary/30
              group-hover:bg-primary/10
              group-hover:shadow-[0_0_18px_#ffffff20]
            "
          >
            <Icon
              size={17}
              strokeWidth={1.8}
              aria-hidden="true"
            />
          </div>

          <ArrowUpRight
            size={14}
            aria-hidden="true"
            className="
              mt-1 shrink-0 text-muted
              transition-all duration-300
              group-hover:-translate-y-0.5
              group-hover:translate-x-0.5
              group-hover:text-primary
            "
          />
        </div>

        {/* Suggestion label */}

        <span
          className="
            mt-3 text-[11px] font-medium
            leading-relaxed text-foreground/80
            transition-colors duration-300
            group-hover:text-foreground
          "
        >
          {suggestion.label}
        </span>

        {/* Bottom highlight */}

        <div
          aria-hidden="true"
          className="
            absolute inset-x-4 bottom-0 h-px
            bg-linear-to-r from-transparent
            via-primary/40 to-transparent
            opacity-0 transition-opacity
            group-hover:opacity-100
          "
        />
      </motion.button>
    </div>
  );
};

/* ====================================================== */
/* MAIN SUGGESTIONS COMPONENT                             */
/* ====================================================== */

const TokiSuggestions = ({
  onSelect,
  disabled = false,
  className = "",
}: TokiSuggestionsProps) => {
  return (
    <section
      aria-label="Suggested questions for Toki"
      className={`space-y-4 ${className}`}
    >
      {/* Section heading */}

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="
              flex size-7 items-center justify-center
              rounded-lg border border-primary/15
              bg-primary/5
            "
          >
            <Sparkles
              size={13}
              className="text-primary"
              aria-hidden="true"
            />
          </div>

          <h3 className="text-xs font-semibold text-foreground">
            Explore with Toki
          </h3>
        </div>

        <span className="font-mono text-[9px] tracking-wider text-muted">
          QUICK PROMPTS
        </span>
      </div>

      <p className="text-[11px] leading-relaxed text-muted">
        Not sure where to start? Pick a question
        and discover smarter ways to manage your AI
        spending.
      </p>

      {/* Interactive suggestion grid */}

      <div className="grid grid-cols-2 gap-2.5">
        {TOKI_SUGGESTIONS.map(
          (suggestion, index) => (
            <SuggestionCard
              key={suggestion.id}
              suggestion={suggestion}
              index={index}
              disabled={disabled}
              onSelect={onSelect}
            />
          )
        )}
      </div>

      {/* Footer */}

      <div className="flex items-center justify-center gap-2 pt-1">
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-border"
        />

        <span className="font-mono text-[8px] tracking-wider text-muted">
          MAKE EVERY TOKEN COUNT
        </span>

        <span
          aria-hidden="true"
          className="h-px flex-1 bg-border"
        />
      </div>
    </section>
  );
};

export default TokiSuggestions;