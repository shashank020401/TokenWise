import {
  useMemo,
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Calculator,
  Layers3,
  Activity,
  ArrowDownLeft,
  ArrowUpRight,
  Zap,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  CircleDollarSign,
  Database,
  LoaderCircle,
  LockKeyhole,
  TrendingUp,
  Cpu,
  type LucideIcon,
} from "lucide-react";

import type {
  Workload,
  ModelCatalogEntry,
  WorkloadMetrics,
  OptimizationSettings,
} from "../../types/workload";

import type { useModelCatalog } from "../../hooks/useModelCatalog";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadSummaryProps {
  catalog: ReturnType<typeof useModelCatalog>;
  workloads: Workload[];
  metrics: WorkloadMetrics;
  settings: OptimizationSettings;

  canAnalyze: boolean;
  unconfirmedFieldsCount: number;

  analysisAvailable?: boolean;
  isAnalyzing?: boolean;
  analysisError?: string | null;

  onAnalyze: () => void;
  onCancelAnalysis: () => void;
}

interface CostSummary {
  monthlyCost: number;
  annualCost: number;

  inputCost: number;
  outputCost: number;

  pricedWorkloads: number;
  unpricedWorkloads: Workload[];

  complete: boolean;
}

/* ====================================================== */
/* FORMATTERS                                             */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const numberFormatter = new Intl.NumberFormat("en-US");

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const formatCurrency = (value: number) => {
  if (value > 0 && value < 0.01) {
    return "< $0.01";
  }

  return currencyFormatter.format(value);
};

/* ====================================================== */
/* BASELINE COST CALCULATIONS                             */
/* ====================================================== */

const calculateCostSummary = (
  workloads: Workload[],
  models: ModelCatalogEntry[]
): CostSummary => {
  let inputCost = 0;
  let outputCost = 0;
  let pricedWorkloads = 0;

  const unpricedWorkloads: Workload[] = [];

  for (const workload of workloads) {
    const model = models.find(item =>
      item.provider === workload.provider && item.id === workload.modelId
    );

    if (!model) {
      unpricedWorkloads.push(workload);
      continue;
    }

    const monthlyInputTokens =
      workload.monthlyRequests *
      workload.inputTokens;

    const monthlyOutputTokens =
      workload.monthlyRequests *
      workload.outputTokens;

    inputCost +=
      (monthlyInputTokens *
        model.pricing.inputPerMillion) /
      1_000_000;

    outputCost +=
      (monthlyOutputTokens *
        model.pricing.outputPerMillion) /
      1_000_000;

    pricedWorkloads++;
  }

  const monthlyCost = inputCost + outputCost;

  return {
    monthlyCost,
    annualCost: monthlyCost * 12,

    inputCost,
    outputCost,

    pricedWorkloads,
    unpricedWorkloads,

    complete:
      workloads.length > 0 &&
      unpricedWorkloads.length === 0,
  };
};

/* ====================================================== */
/* 3D COST INTELLIGENCE CORE                              */
/* ====================================================== */

const CostIntelligenceCore = ({
  cost,
  hasWorkloads,
}: {
  cost: CostSummary;
  hasWorkloads: boolean;
}) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 150,
    damping: 24,
  });

  const springY = useSpring(rotateY, {
    stiffness: 150,
    damping: 24,
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      200px circle at ${mouseX}px ${mouseY}px,
      #C2F52715,
      transparent 80%
    )
  `;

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

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(
      -(y / rect.height - 0.5) * 10
    );

    rotateY.set(
      (x / rect.width - 0.5) * 10
    );
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      style={{ perspective: 1000 }}
      className="group relative min-w-0"
    >
      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
        }}
        className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary/8 via-background to-surface p-5 shadow-[0_5px_0_#C2F52710,0_15px_40px_#00000030]"
      >
        {/* Interactive spotlight */}

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}

        {/* Technical grid */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff05_1px,transparent_1px),linear-gradient(90deg,#ffffff05_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(black,transparent)]"
        />

        {/* Ambient glow */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-primary/10 blur-[60px]"
        />

        {/* Header */}

        <div className="flex items-start justify-between gap-3">
          <span className="rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[9px] tracking-wide text-primary">
            TW / COST ENGINE
          </span>

          <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52715]">
            <CircleDollarSign
              size={25}
              strokeWidth={1.5}
            />
          </div>
        </div>

        {/* Monthly cost */}

        <div className="mt-6">
          <p className="font-mono text-[10px] tracking-widest text-muted uppercase">
            Estimated Monthly Cost
          </p>

          <motion.p
            key={
              cost.complete
                ? cost.monthlyCost
                : "unavailable"
            }
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 5 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="mt-3 break-words font-mono text-4xl font-semibold tracking-tighter text-primary drop-shadow-[0_0_18px_#C2F52725]"
          >
            {cost.complete
              ? formatCurrency(cost.monthlyCost)
              : "—"}
          </motion.p>

          <p className="mt-3 text-[11px] leading-relaxed text-muted">
            {!hasWorkloads
              ? "Add workloads to calculate spending."
              : cost.complete
                ? "Estimated standard token pricing."
                : "Complete model pricing is unavailable."}
          </p>
        </div>

        {/* Annual estimate */}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-primary/10 pt-4">
          <span className="flex items-center gap-2 text-[11px] text-muted">
            <TrendingUp
              size={15}
              className="text-primary"
            />

            Annual Estimate
          </span>

          <span className="break-all text-right font-mono text-sm font-semibold">
            {cost.complete
              ? formatCurrency(cost.annualCost)
              : "—"}
          </span>
        </div>

        {/* Bottom technical indicator */}

        <div className="mt-5 flex items-center justify-between gap-3">
          <div
            aria-hidden="true"
            className="flex items-center gap-1"
          >
            {Array.from({ length: 8 }).map(
              (_, index) => (
                <span
                  key={index}
                  className={`h-1 w-2 rounded-sm ${
                    cost.complete
                      ? "bg-primary/70"
                      : "bg-muted/20"
                  }`}
                />
              )
            )}
          </div>

          <span className="font-mono text-[8px] tracking-wider text-muted">
            {cost.complete
              ? "ESTIMATE READY"
              : "AWAITING DATA"}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* METRIC ROW                                             */
/* ====================================================== */

interface MetricRowProps {
  icon: LucideIcon;
  label: string;
  value: number;
  highlighted?: boolean;
}

const MetricRow = ({
  icon: Icon,
  label,
  value,
  highlighted = false,
}: MetricRowProps) => (
  <div
    className={`flex min-w-0 items-center gap-3 rounded-xl border p-3 ${
      highlighted
        ? "border-primary/15 bg-primary/5"
        : "border-border bg-background/40"
    }`}
  >
    <div
      className={`flex size-9 shrink-0 items-center justify-center rounded-lg border ${
        highlighted
          ? "border-primary/20 bg-primary/5 text-primary"
          : "border-border bg-surface text-muted"
      }`}
    >
      <Icon size={17} strokeWidth={1.6} />
    </div>

    <span className="min-w-0 flex-1 text-[11px] leading-relaxed text-muted">
      {label}
    </span>

    <span
      title={numberFormatter.format(value)}
      className={`shrink-0 font-mono text-sm font-semibold ${
        highlighted
          ? "text-primary"
          : "text-foreground"
      }`}
    >
      {compactFormatter.format(value)}
    </span>
  </div>
);

/* ====================================================== */
/* TOKEN DISTRIBUTION                                     */
/* ====================================================== */

const TokenDistribution = ({
  input,
  output,
}: {
  input: number;
  output: number;
}) => {
  const reduceMotion = useReducedMotion();

  const total = input + output;

  const inputPercentage =
    total > 0 ? (input / total) * 100 : 0;

  const outputPercentage =
    total > 0 ? (output / total) * 100 : 0;

  return (
    <div className="rounded-2xl border border-border bg-background/50 p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-xs font-semibold">
          <Database
            size={15}
            className="text-primary"
          />

          Token Distribution
        </h3>

        <span className="font-mono text-[9px] text-muted">
          MONTHLY
        </span>
      </div>

      {/* Distribution bar */}

      <div
        role="img"
        aria-label={`Input tokens ${inputPercentage.toFixed(
          1
        )}%, output tokens ${outputPercentage.toFixed(1)}%`}
        className="mt-5 flex h-3 overflow-hidden rounded-full border border-white/5 bg-white/5"
      >
        <motion.div
          initial={
            reduceMotion ? false : { width: 0 }
          }
          animate={{
            width: `${inputPercentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          className="h-full bg-linear-to-r from-primary/60 to-primary"
        />

        <motion.div
          initial={
            reduceMotion ? false : { width: 0 }
          }
          animate={{
            width: `${outputPercentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          className="h-full bg-primary/25"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] text-muted">
            <span className="size-2 rounded-full bg-primary" />

            Input
          </p>

          <p className="mt-2 font-mono text-sm font-semibold">
            {inputPercentage.toFixed(1)}%
          </p>
        </div>

        <div className="text-right">
          <p className="flex items-center justify-end gap-2 text-[10px] text-muted">
            <span className="size-2 rounded-full bg-primary/25" />

            Output
          </p>

          <p className="mt-2 font-mono text-sm font-semibold">
            {outputPercentage.toFixed(1)}%
          </p>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* COST BREAKDOWN                                         */
/* ====================================================== */

const CostBreakdown = ({
  cost,
}: {
  cost: CostSummary;
}) => {
  const reduceMotion = useReducedMotion();

  const inputPercentage =
    cost.monthlyCost > 0
      ? (cost.inputCost / cost.monthlyCost) * 100
      : 0;

  const outputPercentage =
    cost.monthlyCost > 0
      ? (cost.outputCost / cost.monthlyCost) * 100
      : 0;

  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">
      <h3 className="flex items-center gap-2 text-xs font-semibold">
        <CircleDollarSign
          size={16}
          className="text-primary"
        />

        Monthly Cost Breakdown
      </h3>

      {!cost.complete ? (
        <p className="mt-4 text-[11px] leading-relaxed text-muted">
          Complete pricing is required to display the
          full cost breakdown.
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {[
            {
              label: "Input Cost",
              value: cost.inputCost,
              percentage: inputPercentage,
              color: "bg-primary",
            },
            {
              label: "Output Cost",
              value: cost.outputCost,
              percentage: outputPercentage,
              color: "bg-primary/35",
            },
          ].map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] text-muted">
                  {item.label}
                </span>

                <span className="font-mono text-xs font-medium">
                  {formatCurrency(item.value)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label={item.label}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={item.percentage}
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5"
              >
                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : { width: 0 }
                  }
                  animate={{
                    width: `${item.percentage}%`,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.6,
                    ease,
                  }}
                  className={`h-full rounded-full ${item.color}`}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ====================================================== */
/* CONFIGURATION CHECKLIST                                */
/* ====================================================== */

const ReadinessCheck = ({
  label,
  description,
  complete,
}: {
  label: string;
  description: string;
  complete: boolean;
}) => (
  <div className="flex items-start gap-3">
    <div
      className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border ${
        complete
          ? "border-primary/15 bg-primary/5 text-primary"
          : "border-border bg-background text-muted"
      }`}
    >
      {complete ? (
        <CheckCircle2 size={15} />
      ) : (
        <AlertCircle size={15} />
      )}
    </div>

    <div className="min-w-0">
      <p className="text-[11px] font-medium">
        {label}
      </p>

      <p className="mt-1 text-[10px] leading-relaxed text-muted">
        {description}
      </p>
    </div>
  </div>
);

/* ====================================================== */
/* MAIN WORKLOAD SUMMARY                                  */
/* ====================================================== */

const WorkloadSummary = ({
  catalog,
  workloads,
  metrics,
  settings,
  canAnalyze,
  unconfirmedFieldsCount,

  analysisAvailable = false,
  isAnalyzing = false,
  analysisError = null,

  onAnalyze,
  onCancelAnalysis,
}: WorkloadSummaryProps) => {
  const reduceMotion = useReducedMotion();

  const cost = useMemo(
    () => calculateCostSummary(workloads, catalog.isReady ? catalog.models : []),
    [workloads, catalog.isReady, catalog.models]
  );

  const hasWorkloads = workloads.length > 0;

  const activeStrategiesCount =
    Object.values(settings).filter(Boolean).length;

  const configurationReady =
    hasWorkloads &&
    canAnalyze &&
    cost.complete &&
    unconfirmedFieldsCount === 0;

  const analysisReady =
    configurationReady &&
    analysisAvailable &&
    !isAnalyzing;

  const handleAnalyze = () => {
    if (!analysisReady) return;

    onAnalyze();
  };

  return (
    <motion.section
      aria-label="Workload summary"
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
        ease,
      }}
      className="relative isolate min-w-0 overflow-hidden rounded-[28px] border border-white/10 bg-surface/80 shadow-[0_20px_60px_#00000030]"
    >
      {/* Top illumination */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
      />

      {/* Header */}

      <div className="flex items-center gap-3 border-b border-border p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary shadow-[0_3px_0_#C2F52710]">
          <Calculator
            size={22}
            strokeWidth={1.6}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-semibold">
            Workload Summary
          </h2>

          <p className="mt-1 text-[10px] text-muted">
            Real-time configuration overview
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[8px] text-primary">
          <span className="size-1.5 rounded-full bg-primary" />

          LIVE
        </span>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {/* 3D cost dashboard */}

        <CostIntelligenceCore
          cost={cost}
          hasWorkloads={hasWorkloads}
        />

        {!catalog.isReady && (
          <div role="status" className="rounded-xl border border-border bg-background/50 p-4 text-xs text-muted">
            <p>{catalog.loading ? "Loading backend model pricing…" : catalog.error || "No model pricing is available."}</p>
            {!catalog.loading && (
              <button type="button" onClick={catalog.reload} className="mt-3 rounded-lg border border-primary/20 px-3 py-2 text-primary">
                Reload Model Catalog
              </button>
            )}
          </div>
        )}
        {catalog.isReady && (
          <p className="text-[10px] leading-relaxed text-muted">
            Backend pricing snapshot: {catalog.pricingVerifiedAt?.slice(0, 10) || "Unknown"} · {catalog.catalogVersion}
          </p>
        )}
        {/* Incomplete pricing warning */}

        {catalog.isReady && cost.unpricedWorkloads.length > 0 && (
          <div
            role="status"
            className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4"
          >
            <div className="flex items-start gap-2">
              <AlertCircle
                size={16}
                className="shrink-0 text-amber-300"
              />

              <div className="min-w-0">
                <p className="text-xs font-medium text-amber-300">
                  Incomplete Model Pricing
                </p>

                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  {cost.pricedWorkloads} of{" "}
                  {workloads.length} workloads have
                  catalog pricing.
                </p>
              </div>
            </div>

            <ul className="mt-3 space-y-2">
              {cost.unpricedWorkloads.map(
                (workload) => (
                  <li
                    key={workload.id}
                    className="rounded-lg border border-amber-400/10 bg-background/30 p-2.5"
                  >
                    <p className="break-words text-[11px] font-medium">
                      {workload.name}
                    </p>

                    <p className="mt-1 break-all font-mono text-[9px] text-muted">
                      {workload.modelId}
                    </p>
                  </li>
                )
              )}
            </ul>

            {cost.pricedWorkloads > 0 && (
              <div className="mt-3 flex items-center justify-between gap-3 border-t border-amber-400/10 pt-3">
                <span className="text-[10px] text-muted">
                  Known-cost subtotal
                </span>

                <span className="font-mono text-xs text-amber-300">
                  {formatCurrency(cost.monthlyCost)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Usage metrics */}

        <div className="space-y-2">
          <MetricRow
            icon={Layers3}
            label="Total Workloads"
            value={metrics.totalWorkloads}
          />

          <MetricRow
            icon={Activity}
            label="Monthly Requests"
            value={metrics.monthlyRequests}
          />

          <MetricRow
            icon={ArrowDownLeft}
            label="Monthly Input Tokens"
            value={metrics.monthlyInputTokens}
          />

          <MetricRow
            icon={ArrowUpRight}
            label="Monthly Output Tokens"
            value={metrics.monthlyOutputTokens}
          />

          <MetricRow
            icon={Database}
            label="Total Monthly Tokens"
            value={metrics.monthlyTotalTokens}
            highlighted
          />
        </div>

        {/* Token visualization */}

        <TokenDistribution
          input={metrics.monthlyInputTokens}
          output={metrics.monthlyOutputTokens}
        />

        {/* Cost breakdown */}

        <CostBreakdown cost={cost} />

        {/* Active strategies */}

        <div className="rounded-xl border border-primary/15 bg-primary/5 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 text-xs font-medium">
              <Zap
                size={16}
                className="text-primary"
              />

              Active Strategies
            </span>

            <span className="font-mono text-sm font-semibold text-primary">
              {activeStrategiesCount}/5
            </span>
          </div>

          <div
            role="meter"
            aria-label="Active strategies"
            aria-valuemin={0}
            aria-valuemax={5}
            aria-valuenow={activeStrategiesCount}
            className="mt-4 grid grid-cols-5 gap-1.5"
          >
            {Array.from({ length: 5 }).map(
              (_, index) => (
                <motion.div
                  key={index}
                  initial={false}
                  animate={{
                    opacity:
                      index < activeStrategiesCount
                        ? 1
                        : 0.2,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.25,
                  }}
                  className={`h-1.5 rounded-full ${
                    index < activeStrategiesCount
                      ? "bg-primary shadow-[0_0_8px_#C2F52730]"
                      : "bg-muted"
                  }`}
                />
              )
            )}
          </div>

          {activeStrategiesCount === 0 && (
            <p className="mt-3 text-[10px] text-muted">
              Baseline analysis only.
            </p>
          )}
        </div>

        {/* Configuration readiness */}

        <div className="rounded-2xl border border-border bg-background/40 p-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold">
            <ShieldCheck
              size={16}
              className="text-primary"
            />

            Configuration Readiness
          </h3>

          <div className="mt-5 space-y-4">
            <ReadinessCheck
              label="Workloads Configured"
              description={
                hasWorkloads
                  ? `${workloads.length} workloads added`
                  : "Add at least one workload"
              }
              complete={hasWorkloads}
            />

            <ReadinessCheck
              label="Model Pricing Available"
              description={
                cost.complete
                  ? "All workloads have catalog pricing"
                  : "Select models with recorded pricing"
              }
              complete={cost.complete}
            />

            <ReadinessCheck
              label="AI Values Reviewed"
              description={
                !hasWorkloads
                  ? "Waiting for workload configuration"
                  : unconfirmedFieldsCount === 0
                    ? "No unconfirmed AI values"
                    : `${unconfirmedFieldsCount} fields require review`
              }
              complete={
                hasWorkloads &&
                unconfirmedFieldsCount === 0
              }
            />

            <ReadinessCheck
              label="Configuration Validated"
              description={
                configurationReady
                  ? "Ready for cost analysis"
                  : "Complete all configuration requirements"
              }
              complete={configurationReady}
            />

            <ReadinessCheck
              label="Analysis Engine"
              description={
                analysisAvailable
                  ? "Analysis service enabled"
                  : "Backend integration pending"
              }
              complete={analysisAvailable}
            />
          </div>
        </div>

        {/* Analysis error */}

        {analysisError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-400/5 p-3 text-xs leading-relaxed text-red-300"
          >
            <AlertCircle
              size={16}
              className="shrink-0"
            />

            {analysisError}
          </div>
        )}

        {/* Analysis status */}

        <div
          role="status"
          className={`flex items-center gap-2 rounded-xl border p-3 ${
            analysisReady
              ? "border-primary/20 bg-primary/5 text-primary"
              : "border-border bg-background/50 text-muted"
          }`}
        >
          {analysisReady ? (
            <CheckCircle2
              size={16}
              className="shrink-0"
            />
          ) : (
            <Cpu
              size={16}
              className="shrink-0"
            />
          )}

          <span className="text-[11px] leading-relaxed">
            {isAnalyzing
              ? "Analyzing the submitted workload snapshot…"
              : analysisReady
                ? "Ready to optimize your AI spending."
                : !analysisAvailable
                  ? "Analysis engine integration pending."
                  : "Complete your configuration to continue."}
          </span>
        </div>

        {/* Analyze button */}

        <motion.button
          type="button"
          disabled={!analysisReady}
          aria-busy={isAnalyzing}
          onClick={handleAnalyze}
          whileHover={
            analysisReady && !reduceMotion
              ? { y: -2 }
              : undefined
          }
          whileTap={
            analysisReady && !reduceMotion
              ? { scale: 0.98 }
              : undefined
          }
          className={`group relative isolate flex min-h-14 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl border px-4 text-sm font-semibold transition-colors ${
            analysisReady
              ? "border-primary bg-primary text-background shadow-[0_4px_0_#789B16,0_0_25px_#C2F52720]"
              : "cursor-not-allowed border-primary/10 bg-primary/5 text-primary/50"
          }`}
        >
          {analysisReady && !reduceMotion && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-white/25 transition-transform duration-700 group-hover:translate-x-[450%]"
            />
          )}

          {isAnalyzing ? (
            <LoaderCircle
              size={19}
              className="motion-safe:animate-spin"
            />
          ) : (
            <Zap
              size={19}
              strokeWidth={2}
            />
          )}

          {isAnalyzing
            ? "Analyzing Costs..."
            : "Analyze My Costs"}

          {!isAnalyzing && (
            <ArrowUpRight
              size={17}
              className="transition-transform group-enabled:group-hover:translate-x-0.5 group-enabled:group-hover:-translate-y-0.5 motion-reduce:transform-none"
            />
          )}
        </motion.button>

        {isAnalyzing && (
          <button type="button" onClick={onCancelAnalysis}
            className="min-h-10 w-full rounded-xl border border-border text-xs text-muted hover:text-foreground">
            Stop Waiting
          </button>
        )}

        {/* Trust indicators */}

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <span className="flex items-center gap-1.5 text-[9px] text-muted">
            <LockKeyhole
              size={12}
              className="text-primary"
            />

            No API keys required
          </span>

          <span className="flex items-center gap-1.5 text-[9px] text-muted">
            <ShieldCheck
              size={12}
              className="text-primary"
            />

            No account required
          </span>
        </div>

        {/* Estimate disclosure */}

        <p className="text-center text-[10px] leading-relaxed text-muted">
          Preview uses recorded base token rates from the backend catalog.
          Long-context pricing, discounts and additional provider fees may
          change the final estimate. The results report uses the backend engine.
        </p>
      </div>
    </motion.section>
  );
};

export default WorkloadSummary;
