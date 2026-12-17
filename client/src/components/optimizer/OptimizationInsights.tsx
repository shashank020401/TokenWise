import {
  useMemo,
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";

import {
  Activity,
  BrainCircuit,
  Cpu,
  Database,
  Layers3,
  GitBranch,
  Coins,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Radar,
  Info,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import type {
  Workload,
  OptimizationSettings,
} from "../../types/workload";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface OptimizationInsightsProps {
  workloads: Workload[];
  settings: OptimizationSettings;
}

type InsightStatus =
  | "opportunity"
  | "inactive"
  | "waiting"
  | "review";

interface Insight {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  value: string;
  unit: string;
  percentage: number;
  status: InsightStatus;
}

/* ====================================================== */
/* FORMATTERS                                             */
/* ====================================================== */

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const ease = [0.22, 1, 0.36, 1] as const;

const statusConfig = {
  opportunity: {
    label: "POTENTIAL",
    color: "text-primary",
    background: "bg-primary/5",
    border: "border-primary/15",
    dot: "bg-primary",
  },

  inactive: {
    label: "DISABLED",
    color: "text-muted",
    background: "bg-white/5",
    border: "border-border",
    dot: "bg-muted",
  },

  waiting: {
    label: "AWAITING DATA",
    color: "text-muted",
    background: "bg-white/5",
    border: "border-border",
    dot: "bg-muted",
  },

  review: {
    label: "REVIEW REQUIRED",
    color: "text-amber-300",
    background: "bg-amber-400/5",
    border: "border-amber-400/15",
    dot: "bg-amber-300",
  },
};

/* ====================================================== */
/* INTELLIGENCE CALCULATIONS                              */
/* ====================================================== */

const calculateInsights = (
  workloads: Workload[],
  settings: OptimizationSettings
) => {
  const totalRequests = workloads.reduce(
    (total, workload) =>
      total + workload.monthlyRequests,
    0
  );

  const totalInputTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
        workload.inputTokens,
    0
  );

  const totalOutputTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
        workload.outputTokens,
    0
  );

  const repeatedPrefixTokens = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
        workload.inputTokens *
        (workload.repeatedPrefixPercentage / 100),
    0
  );

  const batchEligibleRequests = workloads.reduce(
    (total, workload) =>
      total +
      workload.monthlyRequests *
        (workload.batchEligiblePercentage / 100),
    0
  );

  const flexibleQualityWorkloads =
    workloads.filter(
      (workload) =>
        workload.qualityTier === "medium" ||
        workload.qualityTier === "low"
    ).length;

  const routingCandidates = workloads.filter(
    (workload) =>
      workload.qualityTier !== "high" &&
      (
        workload.taskType === "chat" ||
        workload.taskType ===
          "classification-extraction" ||
        workload.taskType === "summarization"
      )
  ).length;

  const providerCount = new Set(
    workloads.map(
      (workload) => workload.provider
    )
  ).size;

  const modelCount = new Set(
    workloads.map(
      (workload) =>
        `${workload.provider}:${workload.modelId}`
    )
  ).size;

  const activeStrategies = Object.values(
    settings
  ).filter(Boolean).length;

  const cachingPercentage =
    totalInputTokens > 0
      ? (repeatedPrefixTokens /
          totalInputTokens) *
        100
      : 0;

  const batchPercentage =
    totalRequests > 0
      ? (batchEligibleRequests /
          totalRequests) *
        100
      : 0;

  const modelReviewPercentage =
    workloads.length > 0
      ? (flexibleQualityWorkloads /
          workloads.length) *
        100
      : 0;

  const routingPercentage =
    workloads.length > 0
      ? (routingCandidates /
          workloads.length) *
        100
      : 0;

  return {
    totalRequests,
    totalInputTokens,
    totalOutputTokens,

    totalTokens:
      totalInputTokens + totalOutputTokens,

    repeatedPrefixTokens,
    batchEligibleRequests,
    flexibleQualityWorkloads,
    routingCandidates,
    providerCount,
    modelCount,
    activeStrategies,
    cachingPercentage,
    batchPercentage,
    modelReviewPercentage,
    routingPercentage,
  };
};

/* ====================================================== */
/* STATUS RESOLVER                                        */
/* ====================================================== */

const resolveStatus = (
  enabled: boolean,
  hasWorkloads: boolean,
  hasOpportunity: boolean
): InsightStatus => {
  if (!enabled) return "inactive";

  if (!hasWorkloads) return "waiting";

  return hasOpportunity
    ? "opportunity"
    : "review";
};

/* ====================================================== */
/* 3D INTELLIGENCE PROCESSOR                              */
/* ====================================================== */

const IntelligenceProcessor = ({
  active,
  workloadCount,
}: {
  active: boolean;
  workloadCount: number;
}) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 120,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 120,
    damping: 22,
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

    if (!rect.width || !rect.height) return;

    rotateX.set(
      -(
        (event.clientY - rect.top) /
          rect.height -
        0.5
      ) * 18
    );

    rotateY.set(
      (
        (event.clientX - rect.left) /
          rect.width -
        0.5
      ) * 18
    );
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      className="relative flex min-h-[280px] items-center justify-center overflow-hidden"
      style={{ perspective: 1000 }}
    >
      {/* Background illumination */}

      <div className="absolute size-48 rounded-full bg-primary/10 blur-[85px]" />

      {/* Technical grid */}

      <div className="absolute inset-0 bg-[linear-gradient(#C2F52708_1px,transparent_1px),linear-gradient(90deg,#C2F52708_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* Radar rings */}

      {[160, 210, 260].map(
        (size, index) => (
          <motion.div
            key={size}
            animate={
              reduceMotion || !active
                ? undefined
                : {
                    rotate:
                      index % 2 === 0
                        ? 360
                        : -360,
                  }
            }
            transition={{
              duration: 20 + index * 8,
              repeat: 1,
              ease: "linear",
            }}
            style={{
              width: size,
              height: size,
            }}
            className="absolute rounded-full border border-dashed border-primary/15"
          >
            <div className="absolute top-0 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
          </motion.div>
        )
      )}

      {/* Crosshair */}

      <div className="absolute h-px w-72 bg-linear-to-r from-transparent via-primary/20 to-transparent" />

      <div className="absolute h-64 w-px bg-linear-to-b from-transparent via-primary/20 to-transparent" />

      {/* 3D processor assembly */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="relative size-36"
      >
        {/* Base plate */}

        <div
          style={{
            transform: "translateZ(-30px)",
          }}
          className="absolute inset-0 rotate-45 rounded-[30px] border border-primary/10 bg-background shadow-2xl"
        />

        {/* Middle plate */}

        <div
          style={{
            transform: "translateZ(-15px)",
          }}
          className="absolute inset-2 rotate-45 rounded-[25px] border border-primary/20 bg-surface"
        />

        {/* Upper processor */}

        <div className="absolute inset-4 rotate-45 rounded-[22px] border border-primary/35 bg-linear-to-br from-surface to-background shadow-[0_0_35px_#C2F52715]" />

        {/* Central intelligence core */}

        <motion.div
          animate={
            reduceMotion || !active
              ? undefined
              : {
                  scale: [1, 1.05, 1],
                }
          }
          transition={{
            duration: 3,
            repeat: 2,
            ease: "easeInOut",
          }}
          className="absolute inset-8 flex items-center justify-center rounded-2xl border border-primary/30 bg-primary/5 shadow-[0_0_30px_#C2F52720]"
        >
          <BrainCircuit
            size={42}
            strokeWidth={1.4}
            className="text-primary drop-shadow-[0_0_12px_#C2F52760]"
          />
        </motion.div>
      </motion.div>

      {/* Floating data indicators */}

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -5, 0] }
        }
        transition={{
          duration: 4,
          repeat: 2,
          ease: "easeInOut",
        }}
        className="absolute top-10 right-4 rounded-xl border border-primary/15 bg-background/90 px-3 py-2 shadow-xl"
      >
        <div className="flex items-center gap-2">
          <Activity
            size={13}
            className="text-primary"
          />

          <span className="font-mono text-[9px] text-primary">
            {active ? "ACTIVE" : "STANDBY"}
          </span>
        </div>
      </motion.div>

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { y: [0, 5, 0] }
        }
        transition={{
          duration: 4,
          repeat: 2,
          ease: "easeInOut",
        }}
        className="absolute bottom-8 left-4 rounded-xl border border-border bg-background/90 px-3 py-2 shadow-xl"
      >
        <p className="font-mono text-[9px] text-muted">
          WORKLOADS
        </p>

        <p className="mt-1 font-mono text-lg font-semibold text-primary">
          {String(workloadCount).padStart(2, "0")}
        </p>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* INTELLIGENCE METRIC                                    */
/* ====================================================== */

const IntelligenceMetric = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
}) => (
  <div className="min-w-0 rounded-xl border border-border bg-background/50 p-4">
    <Icon
      size={17}
      strokeWidth={1.6}
      className="text-primary"
    />

    <p className="mt-3 break-words font-display text-2xl font-semibold tracking-tight">
      {value}
    </p>

    <p className="mt-1 text-[10px] text-muted">
      {label}
    </p>
  </div>
);

/* ====================================================== */
/* INTERACTIVE INSIGHT CARD                               */
/* ====================================================== */

const InsightCard = ({
  insight,
  index,
}: {
  insight: Insight;
  index: number;
}) => {
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      300px circle at ${mouseX}px ${mouseY}px,
      #C2F52710,
      transparent 80%
    )
  `;

  const status = statusConfig[insight.status];

  const Icon = insight.icon;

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
      onPointerMove={handlePointerMove}
      whileHover={
        reduceMotion
          ? undefined
          : { y: -3 }
      }
      transition={{
        duration: 0.25,
        ease,
      }}
      className="group relative isolate min-w-0 overflow-hidden rounded-[22px] border border-border bg-linear-to-br from-surface to-background/80 p-5 shadow-[0_4px_0_#00000030] transition-colors hover:border-primary/20"
    >
      {/* Cursor spotlight */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Header */}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52708]">
          <Icon size={23} strokeWidth={1.6} />

          <span className="absolute -top-2 -right-2 rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-[8px] text-muted">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 font-mono text-[8px] ${status.color} ${status.background} ${status.border}`}
        >
          <span
            className={`size-1.5 rounded-full ${status.dot}`}
          />

          {status.label}
        </span>
      </div>

      {/* Content */}

      <h3 className="mt-5 font-display text-base font-semibold">
        {insight.title}
      </h3>

      <p className="mt-2 min-h-10 text-xs leading-relaxed text-muted">
        {insight.description}
      </p>

      {/* Metric */}

      <div className="mt-5 flex flex-wrap items-end gap-2">
        <span className="font-display text-3xl font-semibold tracking-tight text-primary">
          {insight.value}
        </span>

        <span className="pb-1 text-[10px] text-muted">
          {insight.unit}
        </span>
      </div>

      {/* Progress indicator */}

      <div
        role="progressbar"
        aria-label={`${insight.title} opportunity indicator`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(
          insight.percentage
        )}
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/5"
      >
        <motion.div
          initial={false}
          animate={{
            width: `${Math.min(
              100,
              Math.max(0, insight.percentage)
            )}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
            ease,
          }}
          className={`h-full rounded-full ${
            insight.status === "opportunity"
              ? "bg-linear-to-r from-primary/40 to-primary shadow-[0_0_10px_#C2F52740]"
              : "bg-muted/30"
          }`}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <span className="text-[10px] text-muted">
          Screening indicator
        </span>

        <span className="font-mono text-[10px] text-muted">
          {Math.round(insight.percentage)}%
        </span>
      </div>
    </motion.article>
  );
};

/* ====================================================== */
/* MAIN OPTIMIZATION INSIGHTS                             */
/* ====================================================== */

const OptimizationInsights = ({
  workloads,
  settings,
}: OptimizationInsightsProps) => {
  const reduceMotion = useReducedMotion();

  const metrics = useMemo(
    () => calculateInsights(workloads, settings),
    [workloads, settings]
  );

  const hasWorkloads = workloads.length > 0;

  /* ---------------------------------------------------- */
  /* DYNAMIC INSIGHTS                                     */
  /* ---------------------------------------------------- */

  const insights: Insight[] = [
    {
      id: "model-selection",
      title: "Model Efficiency",
      description:
        "Workloads with flexible quality requirements that may benefit from alternative models.",
      icon: Cpu,

      value: compact.format(
        metrics.flexibleQualityWorkloads
      ),

      unit: "workloads to review",

      percentage:
        metrics.modelReviewPercentage,

      status: resolveStatus(
        settings.modelSelection,
        hasWorkloads,
        metrics.flexibleQualityWorkloads > 0
      ),
    },

    {
      id: "prompt-caching",
      title: "Caching Potential",
      description:
        "Estimated monthly input tokens belonging to repeated prompt prefixes.",
      icon: Database,

      value: compact.format(
        metrics.repeatedPrefixTokens
      ),

      unit: "input tokens / mo",

      percentage:
        metrics.cachingPercentage,

      status: resolveStatus(
        settings.promptCaching,
        hasWorkloads,
        metrics.repeatedPrefixTokens > 0
      ),
    },

    {
      id: "batch-processing",
      title: "Batch Opportunities",
      description:
        "Monthly requests marked as eligible for asynchronous batch processing.",
      icon: Layers3,

      value: compact.format(
        metrics.batchEligibleRequests
      ),

      unit: "requests / mo",

      percentage:
        metrics.batchPercentage,

      status: resolveStatus(
        settings.batchProcessing,
        hasWorkloads,
        metrics.batchEligibleRequests > 0
      ),
    },

    {
      id: "smart-routing",
      title: "Routing Intelligence",
      description:
        "Flexible-quality conversational, extraction and summarization workloads to evaluate for routing.",
      icon: GitBranch,

      value: compact.format(
        metrics.routingCandidates
      ),

      unit: "potential candidates",

      percentage:
        metrics.routingPercentage,

      status: resolveStatus(
        settings.smartRouting,
        hasWorkloads,
        metrics.routingCandidates > 0
      ),
    },
  ];

  return (
    <motion.section
      id="optimization-insights"
      aria-labelledby="insights-heading"
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 20,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.05,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
        ease,
      }}
      className="relative isolate min-w-0 space-y-6"
    >
      {/* Ambient illumination */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-32 left-1/2 -z-10 size-72 -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]"
      />

      {/* Section heading */}

      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Radar
            size={14}
            className="text-primary"
          />

          <span className="font-mono text-[9px] tracking-widest text-primary">
            OPTIMIZATION INTELLIGENCE
          </span>
        </div>

        <h2
          id="insights-heading"
          className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Discover what your
          <br />

          <span className="text-primary">
            infrastructure can do.
          </span>
        </h2>

        <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted sm:text-sm">
          Understand your workload patterns and
          identify potential optimization
          opportunities before running a complete
          cost analysis.
        </p>
      </div>

      {/* ================================================ */}
      {/* INTELLIGENCE DASHBOARD                           */}
      {/* ================================================ */}

      <div className="relative isolate overflow-hidden rounded-[28px] border border-primary/15 bg-linear-to-br from-surface to-background shadow-[0_15px_50px_#00000030]">
        {/* Top illumination */}

        <div
          aria-hidden="true"
          className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
        />

        {/* Dashboard header */}

        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border p-5">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
              <BrainCircuit size={21} />
            </div>

            <div>
              <h3 className="text-sm font-semibold">
                Intelligence Engine
              </h3>

              <p className="mt-1 font-mono text-[9px] text-muted">
                TW / INSIGHT-01
              </p>
            </div>
          </div>

          <div
            role="status"
            className="flex items-center gap-2 rounded-full border border-border bg-background/50 px-3 py-1.5"
          >
            <span
              className={`size-2 rounded-full ${
                hasWorkloads
                  ? "bg-primary shadow-[0_0_8px_#C2F527]"
                  : "bg-muted"
              }`}
            />

            <span className="font-mono text-[9px] text-muted">
              {hasWorkloads
                ? "LIVE WORKLOAD DATA"
                : "AWAITING WORKLOADS"}
            </span>
          </div>
        </div>

        {/* Processor and metrics */}

        <div className="grid items-center gap-4 p-5 lg:grid-cols-2">
          <IntelligenceProcessor
            active={hasWorkloads}
            workloadCount={workloads.length}
          />

          <div className="grid grid-cols-2 gap-3">
            <IntelligenceMetric
              label="Monthly Requests"
              value={compact.format(
                metrics.totalRequests
              )}
              icon={Activity}
            />

            <IntelligenceMetric
              label="Monthly Tokens"
              value={compact.format(
                metrics.totalTokens
              )}
              icon={Layers3}
            />

            <IntelligenceMetric
              label="AI Providers"
              value={String(
                metrics.providerCount
              ).padStart(2, "0")}
              icon={Database}
            />

            <IntelligenceMetric
              label="AI Models"
              value={String(
                metrics.modelCount
              ).padStart(2, "0")}
              icon={Cpu}
            />
          </div>
        </div>

        {/* Active strategies */}

        <div className="border-t border-border p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium">
              Enabled Optimization Strategies
            </span>

            <span className="font-mono text-sm text-primary">
              {metrics.activeStrategies}/5
            </span>
          </div>

          <div className="mt-4 grid grid-cols-5 gap-2">
            {Object.entries(settings).map(
              ([strategy, enabled]) => (
                <motion.div
                  key={strategy}
                  initial={false}
                  animate={{
                    opacity: enabled ? 1 : 0.25,
                  }}
                  transition={{
                    duration: reduceMotion
                      ? 0
                      : 0.3,
                  }}
                  className={`h-2 rounded-full ${
                    enabled
                      ? "bg-primary shadow-[0_0_10px_#C2F52730]"
                      : "bg-muted"
                  }`}
                />
              )
            )}
          </div>
        </div>
      </div>

      {/* ================================================ */}
      {/* EMPTY STATE                                      */}
      {/* ================================================ */}

      {!hasWorkloads && (
        <div className="flex items-start gap-3 rounded-2xl border border-dashed border-primary/15 bg-primary/[0.025] p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
            <Radar size={21} />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Your insights will appear here
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Add a workload manually or select a
              workload template. TokenWise will
              automatically evaluate your usage
              patterns and display relevant
              optimization opportunities.
            </p>
          </div>
        </div>
      )}

      {/* ================================================ */}
      {/* OPPORTUNITY GRID                                 */}
      {/* ================================================ */}

      <div className="grid gap-4 md:grid-cols-2">
        {insights.map((insight, index) => (
          <InsightCard
            key={insight.id}
            insight={insight}
            index={index}
          />
        ))}
      </div>

      {/* ================================================ */}
      {/* COMMITTED CAPACITY                               */}
      {/* ================================================ */}

      <div className="relative isolate overflow-hidden rounded-[22px] border border-border bg-surface/60 p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-40 rounded-full bg-primary/5 blur-3xl"
        />

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52708]">
              <Coins size={24} strokeWidth={1.5} />
            </div>

            <div>
              <h3 className="font-display text-base font-semibold">
                Committed Capacity
              </h3>

              <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted">
                Evaluate a hypothetical committed
                usage discount for predictable
                AI infrastructure demand.
              </p>
            </div>
          </div>

          <span
            className={`rounded-lg border px-3 py-1.5 font-mono text-[9px] ${
              settings.committedCapacity
                ? "border-primary/20 bg-primary/5 text-primary"
                : "border-border bg-background text-muted"
            }`}
          >
            {settings.committedCapacity
              ? "ENABLED"
              : "DISABLED"}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background/50 p-4">
          <div>
            <p className="text-[10px] text-muted">
              Scenario Discount
            </p>

            <p className="mt-2 font-display text-3xl font-semibold text-primary">
              20%
            </p>
          </div>

          <div className="max-w-[240px]">
            <div className="flex items-center gap-2 text-xs text-amber-300">
              <Info size={15} />

              Modeling Assumption
            </div>

            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              This is an assumed discount for
              scenario analysis, not a guaranteed
              provider offer.
            </p>
          </div>
        </div>
      </div>

      {/* ================================================ */}
      {/* TRANSPARENCY NOTICE                              */}
      {/* ================================================ */}

      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/10 bg-linear-to-r from-primary/5 to-background/50 p-5">
        <div className="flex items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
            <ShieldCheck size={20} />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Intelligence without guesswork.
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              These insights are calculated from your
              workload parameters. Actual savings
              depend on verified model pricing,
              provider capabilities, quality
              requirements and compatible
              optimization strategies.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-primary/10 pt-4">
          {[
            "Workload-based metrics",
            "Deterministic calculations",
            "No fabricated savings",
          ].map((label) => (
            <span
              key={label}
              className="flex items-center gap-2 text-[10px] text-muted"
            >
              <CheckCircle2
                size={13}
                className="text-primary"
              />

              {label}
            </span>
          ))}
        </div>

        <Link
          to="/methodology"
          className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
        >
          <Zap size={14} />

          Explore Our Methodology

          <ArrowUpRight size={14} />
        </Link>
      </div>
    </motion.section>
  );
};

export default OptimizationInsights;