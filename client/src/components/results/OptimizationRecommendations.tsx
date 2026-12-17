import {
  useId,
  useState,
  type PointerEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  ArrowUpRight,
  ArrowRight,
  Layers3,
  Cpu,
  Database,
  GitBranch,
  Coins,
  Zap,
  Activity,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  Target,
  TrendingDown,
  TrendingUp,
  ListChecks,
  Lightbulb,
  CircleDollarSign,
  Minus,
  type LucideIcon,
} from "lucide-react";

import type {
  OptimizationReport,
  OptimizationRecommendation,
  RecommendationStatus,
  RecommendationPriority,
  WorkloadResult,
} from "../../types/results";

import type {
  OptimizationStrategy,
} from "../../types/workload";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface OptimizationRecommendationsProps {
  report: OptimizationReport;
}

type FilterOption = "all" | RecommendationStatus;

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatCompact = (value: number) =>
  compactFormatter.format(value);

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

const strategyConfig: Record<
  OptimizationStrategy,
  {
    label: string;
    icon: LucideIcon;
    code: string;
  }
> = {
  "model-selection": {
    label: "Model Selection",
    icon: Cpu,
    code: "MOD",
  },

  "prompt-caching": {
    label: "Prompt Caching",
    icon: Database,
    code: "CAC",
  },

  "batch-processing": {
    label: "Batch Processing",
    icon: Layers3,
    code: "BAT",
  },

  "smart-routing": {
    label: "Smart Routing",
    icon: GitBranch,
    code: "RTE",
  },

  "committed-capacity": {
    label: "Committed Capacity",
    icon: Coins,
    code: "CAP",
  },
};

const priorityConfig: Record<
  RecommendationPriority,
  {
    label: string;
    className: string;
    order: number;
  }
> = {
  high: {
    label: "High Priority",
    className:
      "border-primary/20 bg-primary/5 text-primary",
    order: 0,
  },

  medium: {
    label: "Medium Priority",
    className:
      "border-amber-400/20 bg-amber-400/5 text-amber-300",
    order: 1,
  },

  low: {
    label: "Low Priority",
    className:
      "border-border bg-white/[0.025] text-muted",
    order: 2,
  },
};

const statusConfig: Record<
  RecommendationStatus,
  {
    label: string;
    icon: LucideIcon;
    className: string;
  }
> = {
  recommended: {
    label: "Recommended",
    icon: CheckCircle2,
    className:
      "border-primary/15 bg-primary/5 text-primary",
  },

  optional: {
    label: "Optional",
    icon: Lightbulb,
    className:
      "border-amber-400/15 bg-amber-400/5 text-amber-300",
  },

  "not-applicable": {
    label: "Not Applicable",
    icon: Minus,
    className:
      "border-border bg-background text-muted",
  },
};

const filters: {
  value: FilterOption;
  label: string;
}[] = [
  { value: "all", label: "All Strategies" },
  { value: "recommended", label: "Recommended" },
  { value: "optional", label: "Optional" },
  { value: "not-applicable", label: "Not Applicable" },
];

/* ====================================================== */
/* 3D OPTIMIZATION PROCESSOR                              */
/* ====================================================== */

const OptimizationProcessor = () => {
  const reduceMotion = useReducedMotion();

  const rotateX = useSpring(0, {
    stiffness: 120,
    damping: 20,
  });

  const rotateY = useSpring(0, {
    stiffness: 120,
    damping: 20,
  });

  const handlePointerMove = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    rotateX.set(
      ((event.clientY - rect.top) / rect.height - 0.5) *
        -20
    );

    rotateY.set(
      ((event.clientX - rect.left) / rect.width - 0.5) *
        20
    );
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      className="relative flex h-[260px] items-center justify-center overflow-hidden"
      style={{ perspective: 1200 }}
    >
      {/* Ambient lighting */}

      <div className="absolute size-44 rounded-full bg-primary/10 blur-[70px]" />

      {/* Technical grid */}

      <div className="absolute inset-0 bg-[linear-gradient(#C2F52708_1px,transparent_1px),linear-gradient(90deg,#C2F52708_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* Orbital rings */}

      {[150, 195, 240].map((size, index) => (
        <motion.div
          key={size}
          animate={
            reduceMotion
              ? undefined
              : {
                  rotate: index % 2 === 0 ? 360 : -360,
                }
          }
          transition={{
            duration: 18 + index * 8,
            repeat: 1,
            ease: "linear",
          }}
          style={{
            width: size,
            height: size,
          }}
          className="absolute rounded-full border border-dashed border-primary/15"
        >
          <span className="absolute top-0 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
        </motion.div>
      ))}

      {/* Layered processor */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative size-32"
      >
        {[30, 20, 10].map((depth, index) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(-${depth}px)`,
            }}
            className={`absolute inset-0 rotate-45 rounded-[28px] border border-primary/15 ${
              index % 2 === 0
                ? "bg-background"
                : "bg-surface"
            }`}
          />
        ))}

        <div className="absolute inset-0 rotate-45 rounded-[28px] border border-primary/30 bg-linear-to-br from-primary/10 via-surface to-background shadow-[0_0_40px_#C2F52715]" />

        <div className="absolute inset-5 flex items-center justify-center rounded-2xl border border-primary/25 bg-background/80 shadow-[0_0_30px_#C2F52715]">
          <Zap
            size={42}
            strokeWidth={1.4}
            className="text-primary drop-shadow-[0_0_12px_#C2F52750]"
          />
        </div>
      </motion.div>

      {/* Floating labels */}

      <div className="absolute top-6 right-3 rounded-xl border border-primary/15 bg-background/90 px-3 py-2 shadow-xl">
        <div className="flex items-center gap-2">
          <Target size={14} className="text-primary" />

          <span className="font-mono text-[9px] text-primary">
            COST OPTIMIZATION
          </span>
        </div>
      </div>

      <div className="absolute bottom-6 left-3 rounded-xl border border-border bg-background/90 px-3 py-2 shadow-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck
            size={14}
            className="text-primary"
          />

          <span className="font-mono text-[9px] text-muted">
            ACTION INTELLIGENCE
          </span>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* STRATEGY EMBLEM                                        */
/* ====================================================== */

const StrategyEmblem = ({
  strategy,
}: {
  strategy: OptimizationStrategy;
}) => {
  const Icon = strategyConfig[strategy].icon;

  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotateX: -15,
              rotateY: 20,
              y: -3,
            }
      }
      style={{
        transformStyle: "preserve-3d",
        transformPerspective: 700,
      }}
      className="relative size-14 shrink-0"
    >
      <div className="absolute inset-0 translate-y-2 rounded-2xl border border-primary/10 bg-background" />

      <div className="absolute inset-0 translate-y-1 rounded-2xl border border-primary/15 bg-surface" />

      <div className="absolute inset-0 flex items-center justify-center rounded-2xl border border-primary/25 bg-linear-to-br from-primary/10 to-background shadow-[0_0_25px_#C2F52710]">
        <Icon
          size={26}
          strokeWidth={1.5}
          className="text-primary"
        />

        <div className="absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* FINANCIAL IMPACT                                       */
/* ====================================================== */

const FinancialImpact = ({
  recommendation,
}: {
  recommendation: OptimizationRecommendation;
}) => {
  const negative =
    recommendation.estimatedMonthlySavings < 0;

  const positive =
    recommendation.estimatedMonthlySavings > 0;

  const Icon = negative
    ? TrendingUp
    : positive
      ? TrendingDown
      : Minus;

  return (
    <div className="grid grid-cols-2 gap-3">
      {[
        {
          label: negative
            ? "Monthly Increase"
            : "Monthly Savings",
          value:
            recommendation.estimatedMonthlySavings,
        },
        {
          label: negative
            ? "Annual Increase"
            : "Annual Savings",
          value:
            recommendation.estimatedAnnualSavings,
        },
      ].map((item) => (
        <div
          key={item.label}
          className={`min-w-0 rounded-xl border p-4 ${
            negative
              ? "border-amber-400/15 bg-amber-400/[0.025]"
              : "border-primary/10 bg-primary/[0.025]"
          }`}
        >
          <div className="flex items-center gap-2">
            <Icon
              size={15}
              className={
                negative
                  ? "text-amber-300"
                  : "text-primary"
              }
            />

            <span className="text-[10px] text-muted">
              {item.label}
            </span>
          </div>

          <p
            className={`mt-3 break-all font-display text-xl font-semibold sm:text-2xl ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {formatCurrency(Math.abs(item.value))}
          </p>

          <p className="mt-2 text-[9px] text-muted">
            Estimated impact
          </p>
        </div>
      ))}
    </div>
  );
};

/* ====================================================== */
/* IMPLEMENTATION ROADMAP                                 */
/* ====================================================== */

const ImplementationRoadmap = ({
  steps,
}: {
  steps: string[];
}) => (
  <div className="rounded-2xl border border-border bg-background/40 p-5">
    <div className="flex items-center gap-2.5">
      <ListChecks
        size={19}
        className="text-primary"
      />

      <h4 className="text-sm font-semibold">
        Implementation Roadmap
      </h4>
    </div>

    {steps.length > 0 ? (
      <ol className="mt-6 space-y-5">
        {steps.map((step, index) => (
          <li
            key={index}
            className="relative flex items-start gap-4"
          >
            {index < steps.length - 1 && (
              <span
                aria-hidden="true"
                className="absolute top-9 bottom-[-20px] left-[17px] w-px bg-linear-to-b from-primary/25 to-border"
              />
            )}

            <div className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-surface font-mono text-xs text-primary shadow-[0_3px_0_#C2F52708]">
              {String(index + 1).padStart(2, "0")}
            </div>

            <p className="pt-2 text-xs leading-relaxed text-muted">
              {step}
            </p>
          </li>
        ))}
      </ol>
    ) : (
      <p className="mt-4 text-xs text-muted">
        No implementation steps are available for this
        recommendation.
      </p>
    )}
  </div>
);

/* ====================================================== */
/* BENEFITS AND LIMITATIONS                               */
/* ====================================================== */

const RecommendationNotes = ({
  recommendation,
}: {
  recommendation: OptimizationRecommendation;
}) => (
  <div className="grid gap-4 lg:grid-cols-2">
    {recommendation.benefits.length > 0 && (
      <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] p-4">
        <div className="flex items-center gap-2">
          <CheckCircle2
            size={17}
            className="text-primary"
          />

          <h4 className="text-xs font-semibold">
            Expected Benefits
          </h4>
        </div>

        <ul className="mt-4 space-y-3">
          {recommendation.benefits.map(
            (benefit, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-muted"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />

                {benefit}
              </li>
            )
          )}
        </ul>
      </div>
    )}

    {recommendation.limitations.length > 0 && (
      <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.025] p-4">
        <div className="flex items-center gap-2">
          <AlertCircle
            size={17}
            className="text-amber-300"
          />

          <h4 className="text-xs font-semibold">
            Limitations & Trade-offs
          </h4>
        </div>

        <ul className="mt-4 space-y-3">
          {recommendation.limitations.map(
            (limitation, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-xs leading-relaxed text-muted"
              >
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-300" />

                {limitation}
              </li>
            )
          )}
        </ul>
      </div>
    )}
  </div>
);

/* ====================================================== */
/* INTERACTIVE RECOMMENDATION CARD                        */
/* ====================================================== */

const RecommendationCard = ({
  recommendation,
  workloads,
  index,
}: {
  recommendation: OptimizationRecommendation;
  workloads: WorkloadResult[];
  index: number;
}) => {
  const reduceMotion = useReducedMotion();

  const detailsId = useId();

  const [expanded, setExpanded] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      500px circle at ${mouseX}px ${mouseY}px,
      #C2F5270D,
      transparent 80%
    )
  `;

  const config =
    strategyConfig[recommendation.strategy];

  const priority =
    priorityConfig[recommendation.priority];

  const status =
    statusConfig[recommendation.status];

  const StatusIcon = status.icon;

  const affectedWorkloads = workloads.filter(
    (workload) =>
      recommendation.affectedWorkloadIds.includes(
        workload.id
      )
  );

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  return (
    <motion.article
      layout={!reduceMotion}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        delay: reduceMotion
          ? 0
          : Math.min(index * 0.05, 0.2),
        ease,
      }}
      onPointerMove={handlePointerMove}
      className={`group relative isolate overflow-hidden rounded-[26px] border bg-linear-to-br from-surface to-background shadow-[0_5px_0_#ffffff03] transition-colors ${
        expanded
          ? "border-primary/25"
          : "border-border hover:border-primary/15"
      }`}
    >
      {/* Interactive spotlight */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Metallic reflection */}

      <div className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent" />

      <div className="p-5 sm:p-6">
        {/* Strategy header */}

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <StrategyEmblem
              strategy={recommendation.strategy}
            />

            <div className="min-w-0">
              <span className="font-mono text-[9px] tracking-widest text-muted">
                STRATEGY / {config.code}
              </span>

              <h3 className="mt-2 break-words font-display text-xl font-semibold tracking-tight">
                {recommendation.title}
              </h3>

              <p className="mt-1 text-[11px] text-muted">
                {config.label}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[10px] ${priority.className}`}
          >
            <span className="size-1.5 rounded-full bg-current" />

            {priority.label}
          </span>
        </div>

        {/* Description */}

        <p className="mt-5 text-xs leading-relaxed text-muted sm:text-sm">
          {recommendation.description}
        </p>

        {/* Status */}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[10px] ${status.className}`}
          >
            <StatusIcon size={14} />

            {status.label}
          </span>

          <span className="inline-flex items-center gap-2 text-[11px] text-muted">
            <Layers3
              size={14}
              className="text-primary"
            />

            {affectedWorkloads.length} affected workloads
          </span>
        </div>

        {/* Financial metrics */}

        {recommendation.status !== "not-applicable" && (
          <div className="mt-5">
            <FinancialImpact
              recommendation={recommendation}
            />
          </div>
        )}

        {/* Affected workloads */}

        {affectedWorkloads.length > 0 && (
          <div className="mt-5">
            <p className="text-[10px] text-muted">
              Affected Workloads
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              {affectedWorkloads.map((workload) => (
                <span
                  key={workload.id}
                  className="rounded-lg border border-border bg-background/50 px-2.5 py-1.5 text-[10px] text-muted"
                >
                  {workload.workload.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Expandable implementation details */}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={detailsId}
            initial={
              reduceMotion
                ? false
                : { height: 0, opacity: 0 }
            }
            animate={{
              height: "auto",
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              ease,
            }}
            className="overflow-hidden"
          >
            <div className="space-y-4 border-t border-border p-5 sm:p-6">
              <ImplementationRoadmap
                steps={
                  recommendation.implementationSteps
                }
              />

              <RecommendationNotes
                recommendation={recommendation}
              />

              {/* Official source links */}

              {recommendation.sourceUrls.length > 0 && (
                <div>
                  <p className="mb-3 text-[10px] text-muted">
                    Supporting Documentation
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {recommendation.sourceUrls
                      .filter((url) => {
                        try {
                          return (
                            new URL(url).protocol ===
                            "https:"
                          );
                        } catch {
                          return false;
                        }
                      })
                      .map((url, index) => (
                        <a
                          key={`${url}-${index}`}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2 text-[10px] text-muted transition-colors hover:border-primary/20 hover:text-primary"
                        >
                          Source {index + 1}

                          <ArrowUpRight size={13} />
                        </a>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expand button */}

      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={
          expanded ? detailsId : undefined
        }
        onClick={() =>
          setExpanded((previous) => !previous)
        }
        className="flex min-h-14 w-full items-center justify-between gap-3 border-t border-border bg-background/40 px-5 text-left transition-colors hover:bg-primary/[0.025] sm:px-6"
      >
        <span className="flex items-center gap-2 text-xs font-medium text-primary">
          <ListChecks size={16} />

          {expanded
            ? "Hide Implementation Details"
            : "View Implementation Details"}
        </span>

        <motion.span
          animate={{
            rotate: expanded ? 180 : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
          }}
          className="flex size-8 items-center justify-center rounded-lg border border-border bg-surface text-muted"
        >
          <ChevronDown size={16} />
        </motion.span>
      </button>
    </motion.article>
  );
};

/* ====================================================== */
/* PROGRESS INDICATOR                                     */
/* ====================================================== */

const ProgressIndicator = ({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description?: string;
}) => {
  const reduceMotion = useReducedMotion();

  const percentage = Math.min(
    100,
    Math.max(0, value)
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs text-muted">
          {label}
        </span>

        <span className="font-mono text-xs text-primary">
          {formatPercentage(percentage)}
        </span>
      </div>

      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
        className="mt-3 h-2 overflow-hidden rounded-full bg-white/5"
      >
        <motion.div
          initial={
            reduceMotion
              ? false
              : { width: 0 }
          }
          animate={{
            width: `${percentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.8,
            ease,
          }}
          className="h-full rounded-full bg-primary shadow-[0_0_12px_#C2F52730]"
        />
      </div>

      {description && (
        <p className="mt-2 text-[10px] leading-relaxed text-muted">
          {description}
        </p>
      )}
    </div>
  );
};

/* ====================================================== */
/* ANALYTICS METRIC                                       */
/* ====================================================== */

const AnalyticsMetric = ({
  label,
  value,
  highlighted = false,
}: {
  label: string;
  value: string;
  highlighted?: boolean;
}) => (
  <div className="min-w-0 rounded-xl border border-border bg-background/50 p-4">
    <p className="text-[10px] text-muted">
      {label}
    </p>

    <p
      className={`mt-2 break-all font-display text-xl font-semibold ${
        highlighted
          ? "text-primary"
          : "text-foreground"
      }`}
    >
      {value}
    </p>
  </div>
);

/* ====================================================== */
/* ANALYTICS PANEL                                        */
/* ====================================================== */

const AnalyticsPanel = ({
  title,
  description,
  strategy,
  applied,
  children,
}: {
  title: string;
  description: string;
  strategy: OptimizationStrategy;
  applied: boolean;
  children: React.ReactNode;
}) => (
  <div className="relative isolate min-w-0 overflow-hidden rounded-[24px] border border-border bg-linear-to-br from-surface to-background p-5 sm:p-6">
    <div className="absolute -top-20 -right-20 -z-10 size-48 rounded-full bg-primary/[0.035] blur-3xl" />

    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="flex items-start gap-4">
        <StrategyEmblem strategy={strategy} />

        <div>
          <h3 className="font-display text-lg font-semibold">
            {title}
          </h3>

          <p className="mt-2 text-[11px] leading-relaxed text-muted">
            {description}
          </p>
        </div>
      </div>

      <span
        className={`rounded-lg border px-2.5 py-1.5 font-mono text-[9px] ${
          applied
            ? "border-primary/15 bg-primary/5 text-primary"
            : "border-border bg-background text-muted"
        }`}
      >
        {applied ? "APPLIED" : "NOT APPLIED"}
      </span>
    </div>

    <div className="mt-6 space-y-5">
      {children}
    </div>
  </div>
);

/* ====================================================== */
/* PROMPT CACHING ANALYSIS                                */
/* ====================================================== */

const PromptCachingAnalysis = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const caching = result.caching;

  const cachedPercentage =
    result.usage.monthlyInputTokens > 0
      ? (
          caching.cachedInputTokens /
          result.usage.monthlyInputTokens
        ) * 100
      : 0;

  return (
    <AnalyticsPanel
      title="Prompt Caching"
      description="Reuse eligible repeated input tokens."
      strategy="prompt-caching"
      applied={caching.applied}
    >
      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Cached Input Tokens"
          value={formatCompact(
            caching.cachedInputTokens
          )}
          highlighted
        />

        <AnalyticsMetric
          label="Monthly Savings"
          value={formatCurrency(
            caching.monthlySavings
          )}
          highlighted={caching.monthlySavings > 0}
        />
      </div>

      <ProgressIndicator
        label="Repeated Prefix"
        value={caching.repeatedPrefixPercentage}
        description="Configured repeated portion of input prompts."
      />

      <ProgressIndicator
        label="Assumed Cache Hit Rate"
        value={caching.cacheHitRatePercentage}
      />

      <ProgressIndicator
        label="Cached Share of Input Tokens"
        value={cachedPercentage}
      />

      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Standard Input / 1M"
          value={formatCurrency(
            caching.standardInputPrice
          )}
        />

        <AnalyticsMetric
          label="Cached Input / 1M"
          value={
            caching.cachedInputPrice === null
              ? "Unavailable"
              : formatCurrency(
                  caching.cachedInputPrice
                )
          }
        />
      </div>

      <p className="rounded-xl border border-border bg-background/40 p-4 text-[11px] leading-relaxed text-muted">
        {caching.explanation}
      </p>
    </AnalyticsPanel>
  );
};

/* ====================================================== */
/* BATCH PROCESSING ANALYSIS                              */
/* ====================================================== */

const BatchProcessingAnalysis = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const batch = result.batch;

  const processedPercentage =
    result.usage.monthlyRequests > 0
      ? (
          batch.processedBatchRequests /
          result.usage.monthlyRequests
        ) * 100
      : 0;

  return (
    <AnalyticsPanel
      title="Batch Processing"
      description="Process eligible asynchronous requests."
      strategy="batch-processing"
      applied={batch.applied}
    >
      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Batch Requests"
          value={formatCompact(
            batch.processedBatchRequests
          )}
          highlighted
        />

        <AnalyticsMetric
          label="Monthly Savings"
          value={formatCurrency(
            batch.monthlySavings
          )}
          highlighted={batch.monthlySavings > 0}
        />
      </div>

      <ProgressIndicator
        label="Batch Eligibility"
        value={batch.batchEligiblePercentage}
        description="Configured share of latency-tolerant requests."
      />

      <ProgressIndicator
        label="Processed in Batch"
        value={processedPercentage}
      />

      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Standard Requests"
          value={formatCompact(
            batch.standardRequests
          )}
        />

        <AnalyticsMetric
          label="Eligible Requests"
          value={formatCompact(
            batch.eligibleRequests
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Batch Input / 1M"
          value={
            batch.batchInputPrice === null
              ? "Unavailable"
              : formatCurrency(
                  batch.batchInputPrice
                )
          }
        />

        <AnalyticsMetric
          label="Batch Output / 1M"
          value={
            batch.batchOutputPrice === null
              ? "Unavailable"
              : formatCurrency(
                  batch.batchOutputPrice
                )
          }
        />
      </div>

      <p className="rounded-xl border border-border bg-background/40 p-4 text-[11px] leading-relaxed text-muted">
        {batch.explanation}
      </p>
    </AnalyticsPanel>
  );
};

/* ====================================================== */
/* SMART ROUTING ANALYSIS                                 */
/* ====================================================== */

const SmartRoutingAnalysis = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const routing = result.routing;

  return (
    <AnalyticsPanel
      title="Smart Routing"
      description="Distribute requests across compatible models."
      strategy="smart-routing"
      applied={routing.applied}
    >
      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Routing Destinations"
          value={String(
            routing.destinations.length
          ).padStart(2, "0")}
        />

        <AnalyticsMetric
          label="Monthly Savings"
          value={formatCurrency(
            routing.monthlySavings
          )}
          highlighted={routing.monthlySavings > 0}
        />
      </div>

      {routing.destinations.length > 0 ? (
        <div className="space-y-3">
          {routing.destinations.map(
            (destination, index) => (
              <div
                key={`${destination.model.provider}:${destination.model.id}-${index}`}
                className="rounded-xl border border-border bg-background/50 p-4"
              >
                <div className="flex items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
                    <Cpu size={17} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h4 className="break-words text-xs font-medium">
                      {destination.model.name}
                    </h4>

                    <p className="mt-1 text-[10px] text-muted">
                      {formatCompact(
                        destination.monthlyRequests
                      )}{" "}
                      requests / month
                    </p>
                  </div>

                  <span className="font-mono text-xs text-primary">
                    {formatCurrency(
                      destination.monthlyCost
                    )}
                  </span>
                </div>

                <div className="mt-4">
                  <ProgressIndicator
                    label="Request Allocation"
                    value={
                      destination.requestPercentage
                    }
                  />
                </div>
              </div>
            )
          )}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border p-5 text-center">
          <GitBranch
            size={25}
            className="mx-auto text-muted"
          />

          <p className="mt-3 text-xs text-muted">
            No routing destinations were applied.
          </p>
        </div>
      )}

      <p className="rounded-xl border border-border bg-background/40 p-4 text-[11px] leading-relaxed text-muted">
        {routing.routingAssumption}
      </p>

      {routing.limitations.length > 0 && (
        <div className="rounded-xl border border-amber-400/10 bg-amber-400/[0.025] p-4">
          <p className="flex items-center gap-2 text-xs text-amber-300">
            <AlertCircle size={15} />

            Routing Limitations
          </p>

          <ul className="mt-3 space-y-2">
            {routing.limitations.map(
              (limitation, index) => (
                <li
                  key={index}
                  className="text-[11px] leading-relaxed text-muted"
                >
                  {limitation}
                </li>
              )
            )}
          </ul>
        </div>
      )}
    </AnalyticsPanel>
  );
};

/* ====================================================== */
/* COMMITTED CAPACITY ANALYSIS                            */
/* ====================================================== */

const CommittedCapacityAnalysis = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const capacity = result.committedCapacity;

  return (
    <AnalyticsPanel
      title="Committed Capacity"
      description="Evaluate a hypothetical capacity discount."
      strategy="committed-capacity"
      applied={capacity.applied}
    >
      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.035] p-5">
        <div className="absolute -top-16 -right-16 -z-10 size-40 rounded-full bg-primary/5 blur-3xl" />

        <span className="font-mono text-[9px] tracking-widest text-muted">
          ASSUMED DISCOUNT
        </span>

        <p className="mt-3 font-display text-5xl font-semibold tracking-tight text-primary">
          {formatPercentage(
            capacity.discountPercentage
          )}
        </p>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Hypothetical scenario, not a guaranteed provider
          offer.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <AnalyticsMetric
          label="Eligible Monthly Cost"
          value={formatCurrency(
            capacity.eligibleMonthlyCost
          )}
        />

        <AnalyticsMetric
          label="Discount Amount"
          value={formatCurrency(
            capacity.discountAmount
          )}
          highlighted={capacity.discountAmount > 0}
        />
      </div>

      <div className="rounded-xl border border-primary/10 bg-background/50 p-4">
        <p className="text-[10px] text-muted">
          Final Monthly Cost
        </p>

        <p className="mt-2 break-all font-display text-3xl font-semibold text-primary">
          {formatCurrency(
            capacity.finalMonthlyCost
          )}
        </p>
      </div>

      <p className="rounded-xl border border-border bg-background/40 p-4 text-[11px] leading-relaxed text-muted">
        {capacity.explanation}
      </p>
    </AnalyticsPanel>
  );
};

/* ====================================================== */
/* DETAILED STRATEGY ANALYSIS                             */
/* ====================================================== */

const StrategyAnalysis = ({
  report,
}: OptimizationRecommendationsProps) => {
  const [selectedId, setSelectedId] = useState(
    report.workloads[0]?.id ?? ""
  );

  const selectedWorkload =
    report.workloads.find(
      (workload) => workload.id === selectedId
    ) ?? report.workloads[0];

  if (!selectedWorkload) {
    return null;
  }

  return (
    <section
      id="strategy-analysis"
      className="space-y-5"
    >
      {/* Header */}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-primary">
            <Activity size={16} />

            <span className="font-mono text-[9px] tracking-widest">
              TECHNICAL INTELLIGENCE
            </span>
          </div>

          <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Behind the savings.
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Explore how each optimization strategy affects
            your selected workload.
          </p>
        </div>

        <div className="w-full sm:max-w-xs">
          <label
            htmlFor="strategy-workload"
            className="text-[10px] text-muted"
          >
            Select workload
          </label>

          <select
            id="strategy-workload"
            value={selectedWorkload.id}
            onChange={(event) =>
              setSelectedId(event.target.value)
            }
            className="mt-2 min-h-11 w-full rounded-xl border border-border bg-surface px-3 text-xs outline-none focus:border-primary/40"
          >
            {report.workloads.map((workload) => (
              <option
                key={workload.id}
                value={workload.id}
              >
                {workload.workload.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Technical analytics */}

      <div
        key={selectedWorkload.id}
        className="grid items-start gap-5 xl:grid-cols-2"
      >
        <PromptCachingAnalysis
          result={selectedWorkload}
        />

        <BatchProcessingAnalysis
          result={selectedWorkload}
        />

        <SmartRoutingAnalysis
          result={selectedWorkload}
        />

        <CommittedCapacityAnalysis
          result={selectedWorkload}
        />
      </div>
    </section>
  );
};

/* ====================================================== */
/* OPTIMIZATION OVERVIEW                                  */
/* ====================================================== */

const OptimizationOverview = ({
  report,
}: OptimizationRecommendationsProps) => {
  const recommendedCount =
    report.recommendations.filter(
      (recommendation) =>
        recommendation.status === "recommended"
    ).length;

  const highPriorityCount =
    report.recommendations.filter(
      (recommendation) =>
        recommendation.priority === "high" &&
        recommendation.status === "recommended"
    ).length;

  const negative =
    report.summary.monthlySavings < 0;

  const metrics = [
    {
      label: "Recommended Actions",
      value: String(recommendedCount).padStart(2, "0"),
      icon: ListChecks,
      highlighted: true,
    },

    {
      label: "High Priority Actions",
      value: String(highPriorityCount).padStart(2, "0"),
      icon: Target,
      highlighted: true,
    },

    {
      label: "Applied Strategies",
      value: String(
        report.metrics.appliedStrategies
      ).padStart(2, "0"),
      icon: Zap,
      highlighted: true,
    },

    {
      label: negative
        ? "Monthly Cost Increase"
        : "Net Monthly Savings",
      value: formatCurrency(
        Math.abs(report.summary.monthlySavings)
      ),
      icon: CircleDollarSign,
      highlighted: !negative,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {metrics.map((metric) => {
        const Icon = metric.icon;

        return (
          <div
            key={metric.label}
            className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-border bg-surface/60 p-4 sm:p-5"
          >
            <div className="absolute -top-12 -right-12 -z-10 size-28 rounded-full bg-primary/[0.035] blur-2xl" />

            <div className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
              <Icon size={20} strokeWidth={1.6} />
            </div>

            <p className="mt-4 text-[10px] text-muted">
              {metric.label}
            </p>

            <p
              className={`mt-2 break-all font-display text-2xl font-semibold ${
                metric.highlighted
                  ? "text-primary"
                  : "text-amber-300"
              }`}
            >
              {metric.value}
            </p>
          </div>
        );
      })}
    </div>
  );
};

/* ====================================================== */
/* SECTION HEADER                                         */
/* ====================================================== */

const RecommendationsHeader = () => (
  <div className="relative isolate overflow-hidden rounded-[28px] border border-primary/15 bg-linear-to-br from-surface to-background p-6 sm:p-8">
    <div className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-primary/5 blur-[100px]" />

    <div className="absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

    <div className="grid items-center gap-6 lg:grid-cols-[1.3fr_0.7fr]">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Zap
            size={14}
            className="text-primary"
          />

          <span className="font-mono text-[9px] tracking-[0.15em] text-primary">
            OPTIMIZATION ACTION CENTER
          </span>
        </div>

        <h2
          id="recommendations-heading"
          className="mt-5 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl lg:text-5xl"
        >
          From insights.

          <br />

          <span className="text-primary">
            To real impact.
          </span>
        </h2>

        <p className="mt-4 max-w-xl text-xs leading-relaxed text-muted sm:text-sm">
          Turn financial intelligence into practical
          optimization strategies. Explore prioritized
          recommendations, implementation roadmaps and
          estimated infrastructure savings.
        </p>

        <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
          {[
            "Actionable strategies",
            "Transparent estimates",
            "Documented assumptions",
          ].map((label) => (
            <span
              key={label}
              className="flex items-center gap-2 text-[10px] text-muted"
            >
              <CheckCircle2
                size={14}
                className="text-primary"
              />

              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="hidden lg:block">
        <OptimizationProcessor />
      </div>
    </div>
  </div>
);

/* ====================================================== */
/* MAIN OPTIMIZATION RECOMMENDATIONS                      */
/* ====================================================== */

const OptimizationRecommendations = ({
  report,
}: OptimizationRecommendationsProps) => {
  const [filter, setFilter] =
    useState<FilterOption>("all");

  const recommendations = report.recommendations
    .filter(
      (recommendation) =>
        filter === "all" ||
        recommendation.status === filter
    )
    .sort((a, b) => {
      const statusOrder = {
        recommended: 0,
        optional: 1,
        "not-applicable": 2,
      };

      const statusDifference =
        statusOrder[a.status] -
        statusOrder[b.status];

      if (statusDifference !== 0) {
        return statusDifference;
      }

      const priorityDifference =
        priorityConfig[a.priority].order -
        priorityConfig[b.priority].order;

      if (priorityDifference !== 0) {
        return priorityDifference;
      }

      return (
        b.estimatedMonthlySavings -
        a.estimatedMonthlySavings
      );
    });

  const getFilterCount = (value: FilterOption) =>
    value === "all"
      ? report.recommendations.length
      : report.recommendations.filter(
          (recommendation) =>
            recommendation.status === value
        ).length;

  return (
    <section
      id="optimization-recommendations"
      aria-labelledby="recommendations-heading"
      className="relative min-w-0 space-y-6"
    >
      {/* Section header */}

      <RecommendationsHeader />

      {/* Overview */}

      <OptimizationOverview report={report} />

      {/* Filter toolbar */}

      <div className="rounded-2xl border border-border bg-surface/60 p-3">
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              aria-pressed={filter === item.value}
              onClick={() => setFilter(item.value)}
              className={`relative inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 text-xs transition-colors ${
                filter === item.value
                  ? "border-primary/20 bg-primary/5 text-primary"
                  : "border-transparent text-muted hover:border-border hover:bg-background/50"
              }`}
            >
              {item.label}

              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] ${
                  filter === item.value
                    ? "bg-primary/10 text-primary"
                    : "bg-white/5 text-muted"
                }`}
              >
                {getFilterCount(item.value)}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold">
          Recommended Actions
        </h3>

        <span
          aria-live="polite"
          className="font-mono text-[10px] tracking-widest text-muted"
        >
          {recommendations.length} ACTIONS
        </span>
      </div>

      {/* Recommendation cards */}

      {recommendations.length > 0 ? (
        <div className="grid items-start gap-5 xl:grid-cols-2">
          {recommendations.map(
            (recommendation, index) => (
              <RecommendationCard
                key={recommendation.id}
                recommendation={recommendation}
                workloads={report.workloads}
                index={index}
              />
            )
          )}
        </div>
      ) : (
        <div className="flex min-h-60 flex-col items-center justify-center rounded-[24px] border border-dashed border-border bg-surface/40 p-8 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 text-primary">
            <Lightbulb
              size={28}
              strokeWidth={1.5}
            />
          </div>

          <h3 className="mt-5 font-display text-xl font-semibold">
            No Matching Recommendations
          </h3>

          <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">
            No optimization recommendations are available
            for the selected filter.
          </p>

          {filter !== "all" && (
            <button
              type="button"
              onClick={() => setFilter("all")}
              className="mt-5 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs text-primary"
            >
              View All Strategies
            </button>
          )}
        </div>
      )}

      {/* Detailed technical analytics */}

      <div className="border-t border-border pt-8">
        <StrategyAnalysis report={report} />
      </div>

      {/* Financial transparency */}

      <div className="relative isolate overflow-hidden rounded-[24px] border border-primary/10 bg-linear-to-r from-primary/[0.035] to-background p-5 sm:p-6">
        <div className="absolute -top-20 -right-20 -z-10 size-48 rounded-full bg-primary/5 blur-3xl" />

        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
            <ShieldCheck
              size={24}
              strokeWidth={1.5}
            />
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold">
              Optimize without double counting.
            </h3>

            <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
              The report's net savings represent the
              combined optimization scenario. Individual
              recommendation estimates may overlap and
              should not be added independently to the
              final savings total.
            </p>

            <p className="mt-3 max-w-3xl text-xs leading-relaxed text-muted">
              Validate model quality, provider eligibility,
              latency requirements and contractual terms
              before implementing production changes.
            </p>
          </div>
        </div>
      </div>

      {/* Branding strip */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background/50 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <Activity
            size={16}
            className="text-primary"
          />

          <span className="text-[11px] text-muted">
            Recommendations use the report's documented
            calculations and assumptions.
          </span>
        </div>

        <span className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / ACTION INTELLIGENCE

          <ArrowRight
            size={13}
            className="text-primary"
          />
        </span>
      </div>
    </section>
  );
};

export default OptimizationRecommendations;