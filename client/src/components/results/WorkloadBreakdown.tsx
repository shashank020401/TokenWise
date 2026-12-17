import {
  useId,
  useMemo,
  useState,
  type PointerEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";

import {
  Layers3,
  ArrowRight,
  ArrowUpRight,
  TrendingDown,
  TrendingUp,
  ChevronDown,
  Cpu,
  Database,
  GitBranch,
  Coins,
  Zap,
  Activity,
  Search,
  ArrowDownWideNarrow,
  ShieldCheck,
  CircleDollarSign,
  Box,
  AlertCircle,
  CheckCircle2,
  Minus,
  type LucideIcon,
} from "lucide-react";

import type {
  OptimizationReport,
  WorkloadResult,
  ModelSnapshot,
  CostBreakdown,
} from "../../types/results";

import type {
  OptimizationStrategy,
  Provider,
} from "../../types/workload";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadBreakdownProps {
  report: OptimizationReport;
}

type SortOption =
  | "highest-savings"
  | "highest-cost"
  | "highest-reduction"
  | "name";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const currencyFormatter = new Intl.NumberFormat(
  "en-US",
  {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }
);

const compactFormatter = new Intl.NumberFormat(
  "en-US",
  {
    notation: "compact",
    maximumFractionDigits: 2,
  }
);

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatCompact = (value: number) =>
  compactFormatter.format(value);

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

const providerConfig: Record<
  Provider,
  {
    name: string;
    logo: string;
  }
> = {
  openai: {
    name: "OpenAI",
    logo: "openai.svg",
  },

  anthropic: {
    name: "Anthropic",
    logo: "anthropic.svg",
  },

  google: {
    name: "Google",
    logo: "gemini.svg",
  },

  mistral: {
    name: "Mistral AI",
    logo: "mistral.svg",
  },

  deepseek: {
    name: "DeepSeek",
    logo: "deepseek.svg",
  },

  groq: {
    name: "Groq",
    logo: "groq.svg",
  },
};

const strategyConfig: Record<
  OptimizationStrategy,
  {
    label: string;
    icon: LucideIcon;
  }
> = {
  "model-selection": {
    label: "Model Selection",
    icon: Cpu,
  },

  "prompt-caching": {
    label: "Prompt Caching",
    icon: Database,
  },

  "batch-processing": {
    label: "Batch Processing",
    icon: Layers3,
  },

  "smart-routing": {
    label: "Smart Routing",
    icon: GitBranch,
  },

  "committed-capacity": {
    label: "Committed Capacity",
    icon: Coins,
  },
};

const taskLabels = {
  chat: "Conversational AI",
  "classification-extraction": "Classification & Extraction",
  summarization: "Summarization",
  code: "Code Generation",
  rag: "Retrieval-Augmented Generation",
  agentic: "Agentic Workflow",
};

const tierLabels = {
  flagship: "Flagship",
  mid: "Balanced",
  smallest: "Efficient",
};

/* ====================================================== */
/* PROVIDER LOGO                                          */
/* ====================================================== */

const ProviderLogo = ({
  provider,
}: {
  provider: Provider;
}) => {
  const [failedLogo, setFailedLogo] =
    useState<string | null>(null);

  const config = providerConfig[provider];

  return (
    <div className="relative flex size-12 shrink-0 items-center justify-center rounded-[15px] border border-border bg-background shadow-[0_4px_0_#ffffff05]">

      {failedLogo !== config.logo ? (
        <img
          src={`${import.meta.env.BASE_URL}providers/${config.logo}`}
          alt=""
          onError={() => setFailedLogo(config.logo)}
          className="size-6 object-contain"
        />
      ) : (
        <Cpu
          size={23}
          className="text-primary"
        />
      )}

      <span className="absolute -right-1 -bottom-1 size-2.5 rounded-full border-2 border-background bg-primary" />
    </div>
  );
};

/* ====================================================== */
/* 3D WORKLOAD EMBLEM                                     */
/* ====================================================== */

const WorkloadEmblem = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotateX: -18,
              rotateY: 18,
              y: -4,
            }
      }
      transition={{
        type: "spring",
        stiffness: 200,
        damping: 18,
      }}
      style={{
        transformStyle: "preserve-3d",
      }}
      className="relative size-16 shrink-0"
    >
      <div
        style={{
          transform: "translateZ(-12px)",
        }}
        className="absolute inset-0 translate-y-2 rounded-[20px] border border-primary/10 bg-background"
      />

      <div
        style={{
          transform: "translateZ(-6px)",
        }}
        className="absolute inset-0 translate-y-1 rounded-[20px] border border-primary/15 bg-surface"
      />

      <div className="absolute inset-0 flex items-center justify-center rounded-[20px] border border-primary/25 bg-linear-to-br from-primary/10 to-background shadow-[0_0_30px_#C2F52710]">

        <Layers3
          size={30}
          strokeWidth={1.5}
          className="text-primary"
        />

        <div className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* MODEL INFORMATION                                      */
/* ====================================================== */

const ModelInformation = ({
  model,
  recommended = false,
}: {
  model: ModelSnapshot;
  recommended?: boolean;
}) => (
  <div
    className={`relative min-w-0 rounded-2xl border p-4 ${
      recommended
        ? "border-primary/15 bg-primary/[0.035]"
        : "border-border bg-background/50"
    }`}
  >
    <span
      className={`font-mono text-[9px] tracking-widest ${
        recommended
          ? "text-primary"
          : "text-muted"
      }`}
    >
      {recommended
        ? "RECOMMENDED MODEL"
        : "CURRENT MODEL"}
    </span>

    <div className="mt-4 flex items-center gap-3">
      <ProviderLogo
        provider={model.provider}
      />

      <div className="min-w-0">
        <h4 className="break-words text-sm font-semibold">
          {model.name}
        </h4>

        <p className="mt-1 text-[11px] text-muted">
          {providerConfig[model.provider].name}
        </p>
      </div>
    </div>

    <div className="mt-4 flex flex-wrap items-center gap-2">
      <span className="rounded-md border border-border bg-background px-2 py-1 text-[10px] text-muted">
        {tierLabels[model.tier]}
      </span>

      {recommended && (
        <span className="inline-flex items-center gap-1 rounded-md border border-primary/15 bg-primary/5 px-2 py-1 text-[10px] text-primary">
          <CheckCircle2 size={11} />
          Recommended
        </span>
      )}
    </div>

    <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
      <div>
        <p className="text-[10px] text-muted">
          Input / 1M
        </p>

        <p className="mt-1 font-mono text-xs">
          {formatCurrency(
            model.pricing.inputPerMillion
          )}
        </p>
      </div>

      <div>
        <p className="text-[10px] text-muted">
          Output / 1M
        </p>

        <p className="mt-1 font-mono text-xs">
          {formatCurrency(
            model.pricing.outputPerMillion
          )}
        </p>
      </div>
    </div>
  </div>
);

/* ====================================================== */
/* FINANCIAL METRIC                                       */
/* ====================================================== */

const FinancialMetric = ({
  label,
  value,
  description,
  highlighted = false,
  warning = false,
}: {
  label: string;
  value: number;
  description: string;
  highlighted?: boolean;
  warning?: boolean;
}) => (
  <div
    className={`min-w-0 rounded-xl border p-4 ${
      warning
        ? "border-amber-400/15 bg-amber-400/5"
        : highlighted
          ? "border-primary/15 bg-primary/[0.035]"
          : "border-border bg-background/40"
    }`}
  >
    <p className="text-[11px] text-muted">
      {label}
    </p>

    <p
      className={`mt-2 break-all font-display text-xl font-semibold tracking-tight sm:text-2xl ${
        warning
          ? "text-amber-300"
          : highlighted
            ? "text-primary"
            : "text-foreground"
      }`}
    >
      {formatCurrency(value)}
    </p>

    <p className="mt-2 text-[10px] text-muted">
      {description}
    </p>
  </div>
);

/* ====================================================== */
/* COST COMPARISON BARS                                   */
/* ====================================================== */

const CostComparisonBars = ({
  current,
  optimized,
}: {
  current: number;
  optimized: number;
}) => {
  const reduceMotion = useReducedMotion();

  const maximum = Math.max(
    current,
    optimized,
    0
  );

  const items = [
    {
      label: "Current Cost",
      value: current,
      color: "#71717A",
    },

    {
      label: "Optimized Cost",
      value: optimized,
      color:
        optimized > current
          ? "#FBBF24"
          : "#C2F527",
    },
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-border bg-background/40 p-4">
      {items.map((item) => {
        const percentage =
          maximum > 0
            ? (item.value / maximum) * 100
            : 0;

        return (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] text-muted">
                {item.label}
              </span>

              <span className="font-mono text-xs">
                {formatCurrency(item.value)}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/5"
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
                style={{
                  backgroundColor: item.color,
                  boxShadow: `0 0 12px ${item.color}25`,
                }}
                className="h-full rounded-full"
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ====================================================== */
/* TOKEN USAGE                                            */
/* ====================================================== */

const TokenUsage = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const items = [
    {
      label: "Monthly Requests",
      value: result.usage.monthlyRequests,
      icon: Activity,
    },

    {
      label: "Input Tokens",
      value: result.usage.monthlyInputTokens,
      icon: Database,
    },

    {
      label: "Output Tokens",
      value: result.usage.monthlyOutputTokens,
      icon: Box,
    },

    {
      label: "Total Tokens",
      value: result.usage.monthlyTotalTokens,
      icon: Layers3,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;

        return (
          <div
            key={item.label}
            className="min-w-0 rounded-xl border border-border bg-background/50 p-4"
          >
            <Icon
              size={17}
              strokeWidth={1.6}
              className="text-primary"
            />

            <p className="mt-3 text-[10px] text-muted">
              {item.label}
            </p>

            <p
              title={item.value.toLocaleString("en-US")}
              className="mt-2 break-all font-display text-xl font-semibold"
            >
              {formatCompact(item.value)}
            </p>
          </div>
        );
      })}
    </div>
  );
};

/* ====================================================== */
/* COST BREAKDOWN TABLE                                   */
/* ====================================================== */

const costRows: {
  label: string;
  key: keyof Pick<
    CostBreakdown,
    | "inputCost"
    | "outputCost"
    | "cachedInputCost"
    | "batchInputCost"
    | "batchOutputCost"
    | "subtotal"
    | "committedCapacityDiscount"
    | "total"
  >;
}[] = [
  {
    label: "Standard Input",
    key: "inputCost",
  },

  {
    label: "Standard Output",
    key: "outputCost",
  },

  {
    label: "Cached Input",
    key: "cachedInputCost",
  },

  {
    label: "Batch Input",
    key: "batchInputCost",
  },

  {
    label: "Batch Output",
    key: "batchOutputCost",
  },

  {
    label: "Subtotal",
    key: "subtotal",
  },

  {
    label: "Capacity Discount",
    key: "committedCapacityDiscount",
  },

  {
    label: "Total Monthly Cost",
    key: "total",
  },
];

const CostBreakdownTable = ({
  result,
}: {
  result: WorkloadResult;
}) => (
  <div className="overflow-hidden rounded-2xl border border-border bg-background/40">

    <div className="flex items-center gap-3 border-b border-border p-4">
      <CircleDollarSign
        size={18}
        className="text-primary"
      />

      <h4 className="text-sm font-semibold">
        Detailed Cost Breakdown
      </h4>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] text-left text-xs">

        <caption className="sr-only">
          Monthly cost breakdown in USD
        </caption>

        <thead className="border-b border-border bg-white/[0.02] text-muted">
          <tr>
            <th
              scope="col"
              className="px-4 py-3 font-medium"
            >
              Cost Component
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-right font-medium"
            >
              Current
            </th>

            <th
              scope="col"
              className="px-4 py-3 text-right font-medium"
            >
              Optimized
            </th>
          </tr>
        </thead>

        <tbody>
          {costRows.map((row) => {
            const isTotal =
              row.key === "total";

            const isDiscount =
              row.key ===
              "committedCapacityDiscount";

            const current =
              result.currentCost[row.key];

            const optimized =
              result.optimizedCost[row.key];

            return (
              <tr
                key={row.key}
                className={`border-b border-border/60 last:border-b-0 ${
                  isTotal
                    ? "bg-primary/5 font-semibold"
                    : "hover:bg-white/[0.02]"
                }`}
              >
                <th
                  scope="row"
                  className={`px-4 py-3.5 text-left ${
                    isTotal
                      ? "text-foreground"
                      : "font-normal text-muted"
                  }`}
                >
                  {row.label}
                </th>

                <td className="px-4 py-3.5 text-right font-mono">
                  {formatCurrency(
                    isDiscount
                      ? -Math.abs(current)
                      : current
                  )}
                </td>

                <td
                  className={`px-4 py-3.5 text-right font-mono ${
                    isTotal &&
                    optimized > current
                      ? "text-amber-300"
                      : isTotal || isDiscount
                        ? "text-primary"
                        : "text-foreground"
                  }`}
                >
                  {formatCurrency(
                    isDiscount
                      ? -Math.abs(optimized)
                      : optimized
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

/* ====================================================== */
/* APPLIED STRATEGIES                                     */
/* ====================================================== */

const AppliedStrategies = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  const strategies = result.strategies.filter(
    (strategy) => strategy.applied
  );

  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Zap
            size={18}
            className="text-primary"
          />

          <h4 className="text-sm font-semibold">
            Applied Strategies
          </h4>
        </div>

        <span className="font-mono text-[10px] text-primary">
          {strategies.length} ACTIVE
        </span>
      </div>

      {strategies.length > 0 ? (
        <div className="mt-5 space-y-3">
          {strategies.map((strategy) => {
            const config =
              strategyConfig[strategy.strategy];

            const Icon = config.icon;

            return (
              <div
                key={strategy.strategy}
                className="rounded-xl border border-border bg-surface/40 p-3.5"
              >
                <div className="flex items-start gap-3">

                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
                    <Icon
                      size={18}
                      strokeWidth={1.6}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h5 className="text-xs font-medium">
                        {config.label}
                      </h5>

                      <span
                        className={`font-mono text-xs ${
                          strategy.monthlySavings < 0
                            ? "text-amber-300"
                            : "text-primary"
                        }`}
                      >
                        {formatCurrency(
                          strategy.monthlySavings
                        )}
                        /mo
                      </span>
                    </div>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted">
                      {strategy.explanation}
                    </p>

                    {strategy.limitations.length > 0 && (
                      <p className="mt-2 text-[10px] leading-relaxed text-muted">
                        Limitations:{" "}
                        {strategy.limitations.join(" ")}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed border-border p-5 text-center">
          <p className="text-xs text-muted">
            No optimization strategies were applied
            to this workload.
          </p>
        </div>
      )}
    </div>
  );
};

/* ====================================================== */
/* WORKLOAD NOTES                                         */
/* ====================================================== */

const WorkloadNotes = ({
  result,
}: {
  result: WorkloadResult;
}) => {
  if (
    result.recommendations.length === 0 &&
    result.warnings.length === 0
  ) {
    return null;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">

      {result.recommendations.length > 0 && (
        <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] p-4">
          <div className="flex items-center gap-2">
            <CheckCircle2
              size={17}
              className="text-primary"
            />

            <h4 className="text-xs font-semibold">
              Recommendations
            </h4>
          </div>

          <ul className="mt-4 space-y-3">
            {result.recommendations.map(
              (recommendation, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-[11px] leading-relaxed text-muted"
                >
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />

                  {recommendation}
                </li>
              )
            )}
          </ul>
        </div>
      )}

      {result.warnings.length > 0 && (
        <div className="rounded-2xl border border-amber-400/10 bg-amber-400/[0.025] p-4">
          <div className="flex items-center gap-2">
            <AlertCircle
              size={17}
              className="text-amber-300"
            />

            <h4 className="text-xs font-semibold">
              Important Considerations
            </h4>
          </div>

          <ul className="mt-4 space-y-3">
            {result.warnings.map(
              (warning, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-[11px] leading-relaxed text-muted"
                >
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-300" />

                  {warning}
                </li>
              )
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

/* ====================================================== */
/* INTERACTIVE WORKLOAD CARD                              */
/* ====================================================== */

const WorkloadResultCard = ({
  result,
  index,
  expanded,
  onToggle,
}: {
  result: WorkloadResult;
  index: number;
  expanded: boolean;
  onToggle: () => void;
}) => {
  const reduceMotion = useReducedMotion();

  const contentId = useId();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      500px circle at ${mouseX}px ${mouseY}px,
      #C2F52709,
      transparent 80%
    )
  `;

  const savings = result.savings;

  const negative =
    savings.monthlySavings < 0;

  const positive =
    savings.monthlySavings > 0;

  const hasBaseline =
    savings.currentMonthlyCost > 0;

  const TrendIcon = negative
    ? TrendingUp
    : positive
      ? TrendingDown
      : Minus;

  const appliedStrategies =
    result.strategies.filter(
      (strategy) => strategy.applied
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
          : {
              opacity: 0,
              y: 15,
            }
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
      className={`group relative isolate overflow-hidden rounded-[26px] border bg-linear-to-br from-surface/90 to-background shadow-[0_5px_0_#ffffff03,0_20px_50px_#00000020] transition-colors ${
        expanded
          ? "border-primary/20"
          : "border-border hover:border-primary/15"
      }`}
    >
      {/* Interactive lighting */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            background: spotlight,
          }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Metallic reflection */}

      <div
        aria-hidden="true"
        className="absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-primary/25 to-transparent"
      />

      {/* Card header */}

      <div className="p-5 sm:p-6">

        <div className="flex flex-wrap items-start justify-between gap-5">

          <div className="flex min-w-0 items-center gap-4">
            <ProviderLogo
              provider={
                result.currentModel.provider
              }
            />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9px] tracking-widest text-muted">
                  WORKLOAD /{" "}
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="rounded-md border border-border bg-background px-2 py-1 text-[9px] capitalize text-muted">
                  {result.workload.qualityTier} quality
                </span>
              </div>

              <h3 className="mt-2 break-words font-display text-xl font-semibold tracking-tight">
                {result.workload.name}
              </h3>

              <p className="mt-1.5 text-[11px] text-muted">
                {taskLabels[result.workload.taskType]}
              </p>
            </div>
          </div>

          {/* Savings badge */}

          <div
            className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
              negative
                ? "border-amber-400/15 bg-amber-400/5 text-amber-300"
                : "border-primary/15 bg-primary/5 text-primary"
            }`}
          >
            <TrendIcon
              size={23}
              strokeWidth={1.6}
            />

            <div>
              <p className="font-mono text-[9px] tracking-wider">
                {negative
                  ? "COST INCREASE"
                  : positive
                    ? "COST REDUCTION"
                    : "NO CHANGE"}
              </p>

              <p className="mt-1 font-display text-xl font-semibold">
                {hasBaseline
                  ? formatPercentage(
                      Math.abs(
                        savings.savingsPercentage
                      )
                    )
                  : "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Model migration preview */}

        <div className="mt-6 grid items-center gap-3 sm:grid-cols-[minmax(0,1fr)_36px_minmax(0,1fr)]">

          <ModelInformation
            model={result.currentModel}
          />

          <div className="flex justify-center">
            <motion.div
              animate={
                reduceMotion
                  ? undefined
                  : { x: [0, 3, 0] }
              }
              transition={{
                duration: 1.5,
                repeat: 2,
              }}
              className="flex size-9 rotate-90 items-center justify-center rounded-full border border-primary/15 bg-primary/5 text-primary sm:rotate-0"
            >
              <ArrowRight size={18} />
            </motion.div>
          </div>

          <ModelInformation
            model={result.recommendedModel}
            recommended
          />
        </div>

        {/* Financial metrics */}

        <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">

          <FinancialMetric
            label="Current Cost"
            value={savings.currentMonthlyCost}
            description="Per month"
          />

          <FinancialMetric
            label="Optimized Cost"
            value={savings.optimizedMonthlyCost}
            description="Estimated per month"
            highlighted={!negative}
            warning={negative}
          />

          <FinancialMetric
            label={
              negative
                ? "Monthly Increase"
                : "Monthly Savings"
            }
            value={Math.abs(
              savings.monthlySavings
            )}
            description="Estimated difference"
            highlighted={!negative}
            warning={negative}
          />

          <FinancialMetric
            label={
              negative
                ? "Annual Increase"
                : "Annual Savings"
            }
            value={Math.abs(
              savings.annualSavings
            )}
            description="12-month projection"
            highlighted={!negative}
            warning={negative}
          />
        </div>

        {/* Visual comparison */}

        <div className="mt-5">
          <CostComparisonBars
            current={
              savings.currentMonthlyCost
            }
            optimized={
              savings.optimizedMonthlyCost
            }
          />
        </div>

        {/* Applied strategy badges */}

        <div className="mt-5 flex flex-wrap gap-2">
          {appliedStrategies.map(
            (strategy) => {
              const config =
                strategyConfig[
                  strategy.strategy
                ];

              const Icon = config.icon;

              return (
                <span
                  key={strategy.strategy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/10 bg-primary/[0.035] px-2.5 py-1.5 text-[10px] text-primary"
                >
                  <Icon size={12} />

                  {config.label}
                </span>
              );
            }
          )}

          {appliedStrategies.length === 0 && (
            <span className="text-[11px] text-muted">
              No strategies applied
            </span>
          )}
        </div>
      </div>

      {/* Expandable details */}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={contentId}
            initial={
              reduceMotion
                ? false
                : {
                    height: 0,
                    opacity: 0,
                  }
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
              duration: reduceMotion ? 0 : 0.35,
              ease,
            }}
            className="overflow-hidden"
          >
            <div className="space-y-5 border-t border-border px-5 py-6 sm:px-6">

              {/* Usage */}

              <div>
                <div className="mb-4 flex items-center gap-2.5">
                  <Activity
                    size={18}
                    className="text-primary"
                  />

                  <h4 className="text-sm font-semibold">
                    Monthly Token Consumption
                  </h4>
                </div>

                <TokenUsage result={result} />
              </div>

              {/* Financial and strategy analysis */}

              <div className="grid items-start gap-4 xl:grid-cols-2">
                <CostBreakdownTable
                  result={result}
                />

                <AppliedStrategies
                  result={result}
                />
              </div>

              <WorkloadNotes
                result={result}
              />

              {/* Pricing sources */}

              <div className="flex flex-wrap items-center gap-3">
                {[
                  result.currentModel,
                  result.recommendedModel,
                ]
                  .filter(
                    (model, index, models) =>
                      models.findIndex(
                        (item) =>
                          item.pricingSourceUrl ===
                          model.pricingSourceUrl
                      ) === index
                  )
                  .map((model) => (
                    <a
                      key={model.pricingSourceUrl}
                      href={model.pricingSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-background/50 px-3 py-2 text-[10px] text-muted transition-colors hover:border-primary/20 hover:text-primary"
                    >
                      {
                        providerConfig[
                          model.provider
                        ].name
                      }{" "}
                      Pricing

                      <ArrowUpRight size={12} />
                    </a>
                  ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expand button */}

      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={
          expanded ? contentId : undefined
        }
        onClick={onToggle}
        className="flex min-h-14 w-full items-center justify-between gap-3 border-t border-border bg-background/30 px-5 text-left transition-colors hover:bg-primary/[0.025] sm:px-6"
      >
        <span className="flex items-center gap-2.5 text-xs font-medium text-primary">
          <Layers3 size={16} />

          {expanded
            ? "Hide Detailed Analysis"
            : "View Detailed Analysis"}
        </span>

        <motion.span
          animate={{
            rotate: expanded ? 180 : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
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
/* SECTION HEADER                                         */
/* ====================================================== */

const BreakdownHeader = ({
  report,
}: WorkloadBreakdownProps) => (
  <div className="flex flex-wrap items-end justify-between gap-5">

    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
        <Layers3
          size={14}
          className="text-primary"
        />

        <span className="font-mono text-[9px] tracking-[0.15em] text-primary">
          WORKLOAD INTELLIGENCE
        </span>
      </div>

      <h2
        id="workload-breakdown-heading"
        className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
      >
        Every workload.

        <span className="text-primary">
          {" "}Every opportunity.
        </span>
      </h2>

      <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
        Explore individual workload performance,
        understand cost differences and discover
        exactly where optimization creates value.
      </p>
    </div>

    <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface/60 p-4">
      <WorkloadEmblem />

      <div>
        <p className="font-mono text-[9px] tracking-widest text-muted">
          WORKLOADS ANALYZED
        </p>

        <p className="mt-2 font-display text-3xl font-semibold text-primary">
          {String(report.workloads.length).padStart(
            2,
            "0"
          )}
        </p>
      </div>
    </div>
  </div>
);

/* ====================================================== */
/* MAIN WORKLOAD BREAKDOWN                                */
/* ====================================================== */

const WorkloadBreakdown = ({
  report,
}: WorkloadBreakdownProps) => {
  const [search, setSearch] =
    useState("");

  const [sort, setSort] =
    useState<SortOption>("highest-savings");

  const [expandedIds, setExpandedIds] =
    useState<Set<string>>(new Set());

  const filteredWorkloads = useMemo(() => {
    const query =
      search.trim().toLowerCase();

    const workloads = report.workloads.filter(
      (result) =>
        [
          result.workload.name,
          result.currentModel.name,
          result.recommendedModel.name,
          providerConfig[
            result.currentModel.provider
          ].name,
          providerConfig[
            result.recommendedModel.provider
          ].name,
          taskLabels[result.workload.taskType],
        ].some((value) =>
          value.toLowerCase().includes(query)
        )
    );

    return workloads.sort((a, b) => {
      switch (sort) {
        case "highest-cost":
          return (
            b.savings.currentMonthlyCost -
            a.savings.currentMonthlyCost
          );

        case "highest-reduction": {
          const aPercentage =
            a.savings.currentMonthlyCost > 0
              ? a.savings.savingsPercentage
              : -Infinity;

          const bPercentage =
            b.savings.currentMonthlyCost > 0
              ? b.savings.savingsPercentage
              : -Infinity;

          if (aPercentage === bPercentage) {
            return 0;
          }

          return bPercentage - aPercentage;
        }

        case "name":
          return a.workload.name.localeCompare(
            b.workload.name
          );

        case "highest-savings":
        default:
          return (
            b.savings.monthlySavings -
            a.savings.monthlySavings
          );
      }
    });
  }, [report.workloads, search, sort]);

  const toggleWorkload = (id: string) => {
    setExpandedIds((previous) => {
      const next = new Set(previous);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  };

  const allExpanded =
    filteredWorkloads.length > 0 &&
    filteredWorkloads.every((result) =>
      expandedIds.has(result.id)
    );

  const toggleAll = () => {
    setExpandedIds((previous) => {
      const next = new Set(previous);

      filteredWorkloads.forEach((result) => {
        if (allExpanded) {
          next.delete(result.id);
        } else {
          next.add(result.id);
        }
      });

      return next;
    });
  };

  return (
    <section
      id="workload-breakdown"
      aria-labelledby="workload-breakdown-heading"
      className="relative min-w-0 space-y-6"
    >

      {/* Section header */}

      <BreakdownHeader report={report} />

      {/* Toolbar */}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-surface/60 p-3">

        {/* Search */}

        <div className="relative min-w-0 flex-1 sm:min-w-[220px]">
          <Search
            size={17}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            aria-label="Search workloads"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search workloads or models..."
            className="min-h-11 w-full rounded-xl border border-border bg-background py-2 pr-4 pl-10 text-xs outline-none transition-colors placeholder:text-muted/70 focus:border-primary/40"
          />
        </div>

        {/* Sorting */}

        <div className="relative">
          <ArrowDownWideNarrow
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-primary"
          />

          <select
            aria-label="Sort workloads"
            value={sort}
            onChange={(event) =>
              setSort(
                event.target.value as SortOption
              )
            }
            className="min-h-11 rounded-xl border border-border bg-background py-2 pr-3 pl-9 text-xs text-foreground outline-none focus:border-primary/40"
          >
            <option value="highest-savings">
              Highest Savings
            </option>

            <option value="highest-cost">
              Highest Cost
            </option>

            <option value="highest-reduction">
              Highest Reduction
            </option>

            <option value="name">
              Workload Name
            </option>
          </select>
        </div>

        {/* Expand all */}

        <button
          type="button"
          onClick={toggleAll}
          disabled={
            filteredWorkloads.length === 0
          }
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-4 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Layers3 size={15} />

          {allExpanded
            ? "Collapse All"
            : "Expand All"}
        </button>
      </div>

      {/* Result count */}

      <div
        aria-live="polite"
        className="flex items-center justify-between gap-3"
      >
        <p className="text-[11px] text-muted">
          Showing{" "}
          <span className="font-medium text-foreground">
            {filteredWorkloads.length}
          </span>{" "}
          of {report.workloads.length} workloads
        </p>

        <span className="font-mono text-[9px] tracking-widest text-muted">
          USD / ESTIMATED
        </span>
      </div>

      {/* Workload cards */}

      {filteredWorkloads.length > 0 ? (
        <div className="space-y-5">
          {filteredWorkloads.map(
            (result, index) => (
              <WorkloadResultCard
                key={result.id}
                result={result}
                index={index}
                expanded={
                  expandedIds.has(result.id)
                }
                onToggle={() =>
                  toggleWorkload(result.id)
                }
              />
            )
          )}
        </div>
      ) : (
        <div className="flex min-h-64 flex-col items-center justify-center rounded-[24px] border border-dashed border-border bg-surface/40 p-8 text-center">

          <div className="flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 text-primary">
            <Search
              size={28}
              strokeWidth={1.5}
            />
          </div>

          <h3 className="mt-5 font-display text-xl font-semibold">
            {search.trim()
              ? "No matching workloads"
              : "No workloads available"}
          </h3>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted">
            {search.trim()
              ? "Try searching for a different workload, model or provider."
              : "This optimization report does not contain individual workload results."}
          </p>

          {search.trim() && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 rounded-xl border border-primary/15 bg-primary/5 px-4 py-3 text-xs font-medium text-primary"
            >
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* Transparency strip */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/10 bg-primary/[0.025] px-4 py-3.5">

        <div className="flex items-center gap-2.5">
          <ShieldCheck
            size={17}
            className="shrink-0 text-primary"
          />

          <span className="text-[11px] text-muted">
            Workload-level estimates use report
            pricing, usage and optimization assumptions.
          </span>
        </div>

        <span className="font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / WORKLOAD INTELLIGENCE
        </span>
      </div>
    </section>
  );
};

export default WorkloadBreakdown;