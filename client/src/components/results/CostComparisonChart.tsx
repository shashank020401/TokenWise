import {
  useId,
  useMemo,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useReducedMotion,
} from "motion/react";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from "recharts";

import {
  ChartNoAxesCombined,
  TrendingDown,
  TrendingUp,
  Activity,
  CalendarDays,
  Layers3,
  ArrowDownRight,
  ArrowUpRight,
  Cpu,
  Database,
  GitBranch,
  Coins,
  Zap,
  ShieldCheck,
  Info,
  Minus,
  type LucideIcon,
} from "lucide-react";

import type {
  OptimizationReport,
} from "../../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface CostComparisonChartProps {
  report: OptimizationReport;
}

type ChartPeriod = "monthly" | "annual";

interface ChartDatum {
  label: string;
  current: number;
  optimized: number;
}

interface TooltipEntry {
  name?: string | number;
  value?: number | string;
  color?: string;
  dataKey?: string | number;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: readonly TooltipEntry[];
}

interface ChartPanelProps {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  action?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const PRIMARY = "#C2F527";
const CURRENT = "#71717A";
const WARNING = "#FBBF24";
const MUTED = "#A1A1AA";
const BORDER = "#27272A";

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
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }
);

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatCompact = (value: number) =>
  compactFormatter.format(value);

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

const strategyConfig = {
  "model-selection": {
    label: "Model Selection",
    icon: Cpu,
    color: "#C2F527",
  },

  "prompt-caching": {
    label: "Prompt Caching",
    icon: Database,
    color: "#84CC16",
  },

  "batch-processing": {
    label: "Batch Processing",
    icon: Layers3,
    color: "#22D3EE",
  },

  "smart-routing": {
    label: "Smart Routing",
    icon: GitBranch,
    color: "#A78BFA",
  },

  "committed-capacity": {
    label: "Committed Capacity",
    icon: Coins,
    color: "#FBBF24",
  },
};

/* ====================================================== */
/* CHART TOOLTIP                                          */
/* ====================================================== */

const ChartTooltip = ({
  active,
  payload,
  label,
}: ChartTooltipProps) => {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="min-w-[180px] rounded-xl border border-border bg-background/95 p-4 shadow-2xl backdrop-blur-xl">
      <p className="border-b border-border pb-3 font-mono text-[10px] tracking-wider text-muted">
        {label}
      </p>

      <div className="mt-3 space-y-3">
        {payload.map((entry, index) => {
          const value = Number(entry.value);

          if (!Number.isFinite(value)) {
            return null;
          }

          return (
            <div
              key={`${entry.dataKey}-${index}`}
              className="flex items-center justify-between gap-5"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-2 rounded-sm"
                  style={{
                    backgroundColor:
                      entry.color || PRIMARY,
                  }}
                />

                <span className="text-[11px] text-muted">
                  {entry.name}
                </span>
              </div>

              <span className="font-mono text-xs font-medium text-foreground">
                {formatCurrency(value)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ====================================================== */
/* 3D CHART EMBLEM                                        */
/* ====================================================== */

const ChartEmblem = ({
  icon: Icon,
}: {
  icon: LucideIcon;
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotateX: -15,
              rotateY: 15,
              y: -3,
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
      className="relative size-12 shrink-0"
    >
      {/* Rear plate */}

      <div
        style={{
          transform: "translateZ(-10px)",
        }}
        className="absolute inset-0 translate-y-2 rounded-[15px] border border-primary/10 bg-background"
      />

      {/* Middle plate */}

      <div
        style={{
          transform: "translateZ(-5px)",
        }}
        className="absolute inset-0 translate-y-1 rounded-[15px] border border-primary/15 bg-surface"
      />

      {/* Front plate */}

      <div className="absolute inset-0 flex items-center justify-center rounded-[15px] border border-primary/20 bg-linear-to-br from-primary/10 to-background shadow-[0_0_20px_#C2F52708]">
        <Icon
          size={23}
          strokeWidth={1.6}
          className="text-primary"
        />

        <div className="absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* INTERACTIVE CHART PANEL                                */
/* ====================================================== */

const ChartPanel = ({
  number,
  title,
  description,
  icon,
  action,
  children,
  footer,
  className = "",
}: ChartPanelProps) => {
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      450px circle at ${mouseX}px ${mouseY}px,
      #C2F52708,
      transparent 80%
    )
  `;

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
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 18,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.55,
        ease,
      }}
      onPointerMove={handlePointerMove}
      className={`group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[26px] border border-border bg-linear-to-br from-surface/90 to-background shadow-[0_5px_0_#ffffff03,0_20px_50px_#00000020] ${className}`}
    >
      {/* Cursor-responsive lighting */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            background: spotlight,
          }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />
      )}

      {/* Ambient illumination */}

      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 -z-10 size-64 rounded-full bg-primary/[0.025] blur-[90px]"
      />

      {/* Metallic reflection */}

      <div
        aria-hidden="true"
        className="absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-primary/20 to-transparent"
      />

      {/* Header */}

      <div className="flex flex-wrap items-start justify-between gap-4 p-5 sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <ChartEmblem icon={icon} />

          <div className="min-w-0">
            <span className="font-mono text-[9px] tracking-widest text-muted">
              ANALYTICS / {number}
            </span>

            <h3 className="mt-1 font-display text-lg font-semibold tracking-tight sm:text-xl">
              {title}
            </h3>

            <p className="mt-2 max-w-md text-[11px] leading-relaxed text-muted">
              {description}
            </p>
          </div>
        </div>

        {action}
      </div>

      {/* Chart content */}

      <div className="min-w-0 flex-1 px-4 pb-6 sm:px-6">
        {children}
      </div>

      {/* Footer */}

      {footer && (
        <div className="border-t border-border bg-background/30 px-5 py-3.5 sm:px-6">
          {footer}
        </div>
      )}
    </motion.article>
  );
};

/* ====================================================== */
/* PERIOD SELECTOR                                        */
/* ====================================================== */

const PeriodSelector = ({
  period,
  onChange,
}: {
  period: ChartPeriod;
  onChange: (period: ChartPeriod) => void;
}) => {
  const reduceMotion = useReducedMotion();
  const layoutId = useId();

  return (
    <div
      role="group"
      aria-label="Cost comparison period"
      className="flex rounded-xl border border-border bg-background p-1"
    >
      {(
        [
          "monthly",
          "annual",
        ] as const
      ).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={period === option}
          onClick={() => onChange(option)}
          className={`relative isolate min-h-9 rounded-lg px-3 text-[11px] font-medium capitalize transition-colors ${
            period === option
              ? "text-primary"
              : "text-muted hover:text-foreground"
          }`}
        >
          {period === option && (
            <motion.span
              layoutId={
                reduceMotion
                  ? undefined
                  : layoutId
              }
              transition={{
                type: "spring",
                stiffness: 350,
                damping: 30,
              }}
              className="absolute inset-0 -z-10 rounded-lg border border-primary/15 bg-primary/[0.07]"
            />
          )}

          {option}
        </button>
      ))}
    </div>
  );
};

/* ====================================================== */
/* CHART LEGEND                                           */
/* ====================================================== */

const ChartLegend = ({
  items,
}: {
  items: {
    label: string;
    color: string;
  }[];
}) => (
  <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
    {items.map((item) => (
      <div
        key={item.label}
        className="flex items-center gap-2"
      >
        <span
          className="size-2.5 rounded-sm"
          style={{
            backgroundColor: item.color,
          }}
        />

        <span className="text-[10px] text-muted">
          {item.label}
        </span>
      </div>
    ))}
  </div>
);

/* ====================================================== */
/* ACCESSIBLE CHART DATA                                  */
/* ====================================================== */

const AccessibleChartData = ({
  data,
}: {
  data: ChartDatum[];
}) => (
  <details className="mt-4 rounded-xl border border-border bg-background/30">
    <summary className="cursor-pointer px-4 py-3 text-[11px] text-muted hover:text-foreground">
      View chart data
    </summary>

    <div className="overflow-x-auto px-4 pb-4">
      <table className="w-full text-left text-[11px]">
        <caption className="sr-only">
          Current and optimized costs in US dollars
        </caption>

        <thead className="text-muted">
          <tr className="border-b border-border">
            <th scope="col" className="py-3 pr-4">
              Period
            </th>

            <th scope="col" className="py-3 pr-4">
              Current
            </th>

            <th scope="col" className="py-3">
              Optimized
            </th>
          </tr>
        </thead>

        <tbody>
          {data.map((row) => (
            <tr
              key={row.label}
              className="border-b border-border/50"
            >
              <th
                scope="row"
                className="py-3 pr-4 font-normal"
              >
                {row.label}
              </th>

              <td className="py-3 pr-4 font-mono">
                {formatCurrency(row.current)}
              </td>

              <td className="py-3 font-mono text-primary">
                {formatCurrency(row.optimized)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </details>
);

/* ====================================================== */
/* CURRENT VS OPTIMIZED COST                              */
/* ====================================================== */

const SpendingComparison = ({
  report,
}: CostComparisonChartProps) => {
  const reduceMotion = useReducedMotion();

  const gradientId = useId().replace(/:/g, "");

  const [period, setPeriod] =
    useState<ChartPeriod>("monthly");

  const multiplier =
    period === "annual" ? 12 : 1;

  const current =
    report.summary.currentMonthlyCost *
    multiplier;

  const optimized =
    report.summary.optimizedMonthlyCost *
    multiplier;

  const savings = current - optimized;

  const negative = savings < 0;

  const optimizedColor = negative
    ? WARNING
    : PRIMARY;

  const data = [
    {
      label:
        period === "monthly"
          ? "Monthly Spending"
          : "Annual Spending",

      current,
      optimized,
    },
  ];

  const SavingsIcon = negative
    ? ArrowUpRight
    : savings > 0
      ? ArrowDownRight
      : Minus;

  return (
    <ChartPanel
      number="01"
      title="Cost Comparison"
      description="Compare your existing infrastructure spending against the proposed optimized configuration."
      icon={ChartNoAxesCombined}
      action={
        <PeriodSelector
          period={period}
          onChange={setPeriod}
        />
      }
      footer={
        <ChartLegend
          items={[
            {
              label: "Current spending",
              color: CURRENT,
            },
            {
              label: "Optimized spending",
              color: optimizedColor,
            },
          ]}
        />
      }
    >
      {/* Financial highlights */}

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-background/60 p-4">
          <p className="text-[10px] text-muted">
            Current Cost
          </p>

          <p className="mt-2 break-all font-display text-2xl font-semibold tracking-tight">
            {formatCurrency(current)}
          </p>

          <span className="mt-2 inline-block font-mono text-[9px] tracking-wider text-muted">
            BASELINE / USD
          </span>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-primary/[0.035] p-4">
          <p className="text-[10px] text-muted">
            Optimized Cost
          </p>

          <p
            className={`mt-2 break-all font-display text-2xl font-semibold tracking-tight ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {formatCurrency(optimized)}
          </p>

          <span className="mt-2 inline-block font-mono text-[9px] tracking-wider text-muted">
            ESTIMATED / USD
          </span>
        </div>
      </div>

      {/* Recharts bar visualization */}

      <div
        aria-hidden="true"
        className="mt-6 h-[290px] min-w-0"
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
        >
          <BarChart
            data={data}
            barGap={18}
            margin={{
              top: 15,
              right: 10,
              left: 0,
              bottom: 5,
            }}
          >
            <defs>
              <linearGradient
                id={`${gradientId}-current`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#A1A1AA"
                  stopOpacity={0.85}
                />

                <stop
                  offset="100%"
                  stopColor="#27272A"
                />
              </linearGradient>

              <linearGradient
                id={`${gradientId}-optimized`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={optimizedColor}
                />

                <stop
                  offset="100%"
                  stopColor={optimizedColor}
                  stopOpacity={0.25}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke={BORDER}
              strokeDasharray="4 5"
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: MUTED,
                fontSize: 11,
              }}
              tickMargin={15}
            />

            <YAxis
              domain={[0, "auto"]}
              width={65}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompact}
              tick={{
                fill: MUTED,
                fontSize: 10,
              }}
            />

            <Tooltip
              content={<ChartTooltip />}
              cursor={{
                fill: "#FFFFFF03",
              }}
            />

            <Bar
              dataKey="current"
              name="Current cost"
              fill={`url(#${gradientId}-current)`}
              stroke="#71717A"
              strokeWidth={0.6}
              radius={[9, 9, 0, 0]}
              maxBarSize={95}
              isAnimationActive={!reduceMotion}
              animationDuration={850}
            />

            <Bar
              dataKey="optimized"
              name="Optimized cost"
              fill={`url(#${gradientId}-optimized)`}
              stroke={optimizedColor}
              strokeWidth={0.7}
              radius={[9, 9, 0, 0]}
              maxBarSize={95}
              isAnimationActive={!reduceMotion}
              animationDuration={1000}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Savings indicator */}

      <div
        className={`mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-4 ${
          negative
            ? "border-amber-400/15 bg-amber-400/5"
            : "border-primary/15 bg-primary/[0.035]"
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex size-10 items-center justify-center rounded-xl border ${
              negative
                ? "border-amber-400/15 bg-amber-400/5 text-amber-300"
                : "border-primary/15 bg-primary/5 text-primary"
            }`}
          >
            <SavingsIcon size={20} />
          </div>

          <div>
            <p className="text-xs font-medium">
              {negative
                ? "Estimated Cost Increase"
                : "Estimated Savings"}
            </p>

            <p className="mt-1 text-[10px] text-muted">
              {period === "monthly"
                ? "Per month"
                : "Over twelve months"}
            </p>
          </div>
        </div>

        <p
          className={`break-all font-display text-2xl font-semibold ${
            negative
              ? "text-amber-300"
              : "text-primary"
          }`}
        >
          {formatCurrency(Math.abs(savings))}
        </p>
      </div>

      <AccessibleChartData data={data} />
    </ChartPanel>
  );
};

/* ====================================================== */
/* STRATEGY SAVINGS DISTRIBUTION                          */
/* ====================================================== */

const StrategyDistribution = ({
  report,
}: CostComparisonChartProps) => {
  const reduceMotion = useReducedMotion();

  const strategies = useMemo(
    () =>
      report.strategySavings
        .filter((strategy) => strategy.applied)
        .map((strategy) => {
          const config =
            strategyConfig[
              strategy.strategy as keyof typeof strategyConfig
            ];

          return {
            id: strategy.strategy,
            label:
              config?.label ||
              strategy.strategy,

            icon: config?.icon || Zap,
            color: config?.color || MUTED,
            savings: strategy.monthlySavings,
          };
        })
        .sort(
          (a, b) =>
            b.savings - a.savings
        ),

    [report.strategySavings]
  );

  const maximum = Math.max(
    0,
    ...strategies.map((strategy) =>
      Math.abs(strategy.savings)
    )
  );

  const attributedSavings = strategies.reduce(
    (total, strategy) =>
      total + strategy.savings,
    0
  );

  return (
    <ChartPanel
      number="02"
      title="Savings Distribution"
      description="Monthly financial contributions attributed to applied optimization strategies."
      icon={Layers3}
      footer={
        <div className="flex items-center gap-2">
          <ShieldCheck
            size={15}
            className="shrink-0 text-primary"
          />

          <span className="text-[10px] text-muted">
            Uses strategy contributions from the
            optimization report.
          </span>
        </div>
      }
    >
      {/* Strategy summary */}

      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-linear-to-br from-primary/5 to-background p-5">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 -z-10 size-40 rounded-full bg-primary/10 blur-[60px]"
        />

        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[9px] tracking-widest text-muted">
            APPLIED STRATEGIES
          </span>

          <span className="rounded-lg border border-primary/15 bg-primary/5 px-2.5 py-1 font-mono text-[10px] text-primary">
            {String(strategies.length).padStart(
              2,
              "0"
            )}{" "}
            / 05
          </span>
        </div>

        <p
          className={`mt-4 break-all font-display text-3xl font-semibold tracking-tight ${
            attributedSavings < 0
              ? "text-amber-300"
              : "text-primary"
          }`}
        >
          {formatCurrency(attributedSavings)}
        </p>

        <p className="mt-2 text-[11px] text-muted">
          Total attributed monthly contribution
        </p>
      </div>

      {/* Strategy breakdown */}

      {strategies.length > 0 ? (
        <div className="mt-6 space-y-3">
          {strategies.map((strategy, index) => {
            const Icon = strategy.icon;

            const percentage =
              maximum > 0
                ? (
                    Math.abs(strategy.savings) /
                    maximum
                  ) * 100
                : 0;

            const color =
              strategy.savings < 0
                ? WARNING
                : strategy.color;

            return (
              <motion.div
                key={strategy.id}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        x: -8,
                      }
                }
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion
                    ? 0
                    : 0.35,

                  delay: reduceMotion
                    ? 0
                    : index * 0.07,
                }}
                className="rounded-xl border border-border bg-background/40 p-3.5 transition-colors hover:border-primary/15"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      color,
                      borderColor: `${color}25`,
                      backgroundColor: `${color}08`,
                    }}
                  >
                    <Icon
                      size={19}
                      strokeWidth={1.6}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium">
                        {strategy.label}
                      </span>

                      <span
                        className="font-mono text-xs font-medium"
                        style={{ color }}
                      >
                        {formatCurrency(
                          strategy.savings
                        )}
                      </span>
                    </div>

                    <div
                      aria-hidden="true"
                      className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"
                    >
                      <motion.div
                        initial={{
                          width: reduceMotion
                            ? `${percentage}%`
                            : 0,
                        }}
                        whileInView={{
                          width: `${percentage}%`,
                        }}
                        viewport={{ once: true }}
                        transition={{
                          duration: reduceMotion
                            ? 0
                            : 0.8,

                          ease,
                        }}
                        style={{
                          backgroundColor: color,
                          boxShadow: `0 0 10px ${color}30`,
                        }}
                        className="h-full rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-background/40 p-6 text-center">
          <Layers3
            size={32}
            strokeWidth={1.3}
            className="text-muted/50"
          />

          <h4 className="mt-4 text-sm font-medium">
            No strategies applied
          </h4>

          <p className="mt-2 max-w-xs text-[11px] leading-relaxed text-muted">
            No strategy contributions are available
            for this optimization report.
          </p>
        </div>
      )}

      <div className="mt-5 flex items-start gap-2.5">
        <Info
          size={15}
          className="mt-0.5 shrink-0 text-muted"
        />

        <p className="text-[10px] leading-relaxed text-muted">
          Bars are scaled relative to the largest
          strategy contribution. These values are
          reported contributions, not independently
          calculated discounts.
        </p>
      </div>
    </ChartPanel>
  );
};

/* ====================================================== */
/* 12-MONTH SAVINGS PROJECTION                            */
/* ====================================================== */

const AnnualProjection = ({
  report,
}: CostComparisonChartProps) => {
  const reduceMotion = useReducedMotion();

  const gradientId = useId().replace(/:/g, "");

  const summary = report.summary;

  const negative =
    summary.monthlySavings < 0;

  const positive =
    summary.monthlySavings > 0;

  const optimizedColor = negative
    ? WARNING
    : PRIMARY;

  const TrendIcon = negative
    ? TrendingUp
    : positive
      ? TrendingDown
      : Minus;

  const projection = useMemo(
    () =>
      Array.from(
        { length: 13 },
        (_, month) => ({
          label: `M${month}`,

          current:
            summary.currentMonthlyCost *
            month,

          optimized:
            summary.optimizedMonthlyCost *
            month,

          savings:
            summary.monthlySavings *
            month,
        })
      ),

    [
      summary.currentMonthlyCost,
      summary.optimizedMonthlyCost,
      summary.monthlySavings,
    ]
  );

  const annualCurrent =
    summary.currentMonthlyCost * 12;

  const annualOptimized =
    summary.optimizedMonthlyCost * 12;

  const annualSavings =
    summary.monthlySavings * 12;

  return (
    <ChartPanel
      number="03"
      title="12-Month Financial Projection"
      description="Explore the cumulative financial impact of your optimization over the next twelve months."
      icon={CalendarDays}
      action={
        <span className="inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2 font-mono text-[9px] tracking-wider text-primary">
          <Activity size={13} />

          12-MONTH FORECAST
        </span>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-4">
          <ChartLegend
            items={[
              {
                label: "Current cumulative cost",
                color: CURRENT,
              },
              {
                label: "Optimized cumulative cost",
                color: optimizedColor,
              },
            ]}
          />

          <span className="font-mono text-[9px] tracking-wider text-muted">
            USD / CUMULATIVE
          </span>
        </div>
      }
    >
      {/* Projection statistics */}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-background/50 p-4 sm:p-5">
          <p className="text-[11px] text-muted">
            Current Annual Cost
          </p>

          <p className="mt-3 break-all font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {formatCurrency(annualCurrent)}
          </p>
        </div>

        <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] p-4 sm:p-5">
          <p className="text-[11px] text-muted">
            Optimized Annual Cost
          </p>

          <p
            className={`mt-3 break-all font-display text-2xl font-semibold tracking-tight sm:text-3xl ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {formatCurrency(annualOptimized)}
          </p>
        </div>

        <div
          className={`relative isolate overflow-hidden rounded-2xl border p-4 sm:p-5 ${
            negative
              ? "border-amber-400/15 bg-amber-400/5"
              : "border-primary/20 bg-primary/5"
          }`}
        >
          <div
            aria-hidden="true"
            className="absolute -top-12 -right-12 -z-10 size-36 rounded-full bg-primary/5 blur-3xl"
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] text-muted">
              {negative
                ? "Annual Cost Increase"
                : "Projected Annual Savings"}
            </p>

            <TrendIcon
              size={17}
              className={
                negative
                  ? "text-amber-300"
                  : "text-primary"
              }
            />
          </div>

          <p
            className={`mt-3 break-all font-display text-2xl font-semibold tracking-tight sm:text-3xl ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {formatCurrency(
              Math.abs(annualSavings)
            )}
          </p>
        </div>
      </div>

      {/* Cumulative area chart */}

      <div
        aria-hidden="true"
        className="mt-8 h-[290px] min-w-0 sm:h-[350px]"
      >
        <ResponsiveContainer
          width="100%"
          height="100%"
          minWidth={0}
        >
          <AreaChart
            data={projection}
            margin={{
              top: 15,
              right: 15,
              left: 0,
              bottom: 10,
            }}
          >
            <defs>
              <linearGradient
                id={`${gradientId}-baseline`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={CURRENT}
                  stopOpacity={0.25}
                />

                <stop
                  offset="100%"
                  stopColor={CURRENT}
                  stopOpacity={0.01}
                />
              </linearGradient>

              <linearGradient
                id={`${gradientId}-projection`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={optimizedColor}
                  stopOpacity={0.22}
                />

                <stop
                  offset="100%"
                  stopColor={optimizedColor}
                  stopOpacity={0.01}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke={BORDER}
              strokeDasharray="4 5"
            />

            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tickMargin={14}
              minTickGap={12}
              tick={{
                fill: MUTED,
                fontSize: 10,
              }}
            />

            <YAxis
              domain={[0, "auto"]}
              width={65}
              axisLine={false}
              tickLine={false}
              tickFormatter={formatCompact}
              tick={{
                fill: MUTED,
                fontSize: 10,
              }}
            />

            <Tooltip
              content={<ChartTooltip />}
              cursor={{
                stroke: PRIMARY,
                strokeOpacity: 0.25,
                strokeDasharray: "4 4",
              }}
            />

            <ReferenceLine
              x="M12"
              stroke={PRIMARY}
              strokeOpacity={0.25}
              strokeDasharray="4 4"
            />

            <Area
              type="linear"
              dataKey="current"
              name="Current cost"
              stroke={CURRENT}
              strokeWidth={2}
              fill={`url(#${gradientId}-baseline)`}
              dot={false}
              activeDot={{
                r: 4,
                fill: CURRENT,
                stroke: "#09090B",
                strokeWidth: 2,
              }}
              isAnimationActive={!reduceMotion}
              animationDuration={1000}
            />

            <Area
              type="linear"
              dataKey="optimized"
              name="Optimized cost"
              stroke={optimizedColor}
              strokeWidth={2.5}
              fill={`url(#${gradientId}-projection)`}
              dot={false}
              activeDot={{
                r: 5,
                fill: optimizedColor,
                stroke: "#09090B",
                strokeWidth: 2,
              }}
              isAnimationActive={!reduceMotion}
              animationDuration={1200}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Projection milestones */}

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[3, 6, 9, 12].map((month) => {
          const savings =
            summary.monthlySavings * month;

          return (
            <div
              key={month}
              className="rounded-xl border border-border bg-background/40 p-4"
            >
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary" />

                <span className="font-mono text-[9px] tracking-widest text-muted">
                  MONTH {month}
                </span>
              </div>

              <p
                className={`mt-3 break-all font-display text-lg font-semibold ${
                  savings < 0
                    ? "text-amber-300"
                    : "text-primary"
                }`}
              >
                {formatCurrency(
                  Math.abs(savings)
                )}
              </p>

              <p className="mt-1 text-[10px] text-muted">
                {savings < 0
                  ? "Cumulative increase"
                  : "Cumulative savings"}
              </p>
            </div>
          );
        })}
      </div>

      <AccessibleChartData
        data={projection}
      />

      <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4">
        <Info
          size={16}
          className="mt-0.5 shrink-0 text-primary"
        />

        <p className="text-[11px] leading-relaxed text-muted">
          This projection assumes consistent monthly
          request volume, token consumption, model
          pricing and optimization settings throughout
          the twelve-month period. It is an estimate,
          not a guaranteed financial outcome.
        </p>
      </div>
    </ChartPanel>
  );
};

/* ====================================================== */
/* ANALYTICS HEADER                                       */
/* ====================================================== */

const AnalyticsHeader = ({
  report,
}: CostComparisonChartProps) => {
  const summary = report.summary;

  const negative =
    summary.monthlySavings < 0;

  const hasBaseline =
    summary.currentMonthlyCost > 0;

  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Activity
            size={14}
            className="text-primary"
          />

          <span className="font-mono text-[9px] tracking-[0.15em] text-primary">
            COST ANALYTICS
          </span>
        </div>

        <h2
          id="cost-comparison-heading"
          className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
        >
          See the difference.

          <span className="text-primary">
            {" "}Measure the impact.
          </span>
        </h2>

        <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
          Visualize infrastructure spending,
          understand the contribution of each
          optimization strategy and explore your
          projected long-term financial impact.
        </p>
      </div>

      {/* Financial intelligence badge */}

      <div className="flex items-center gap-4 rounded-2xl border border-border bg-surface/60 px-4 py-3">
        <ChartEmblem
          icon={
            negative
              ? TrendingUp
              : TrendingDown
          }
        />

        <div>
          <p className="font-mono text-[9px] tracking-widest text-muted">
            {negative
              ? "COST INCREASE"
              : "COST REDUCTION"}
          </p>

          <p
            className={`mt-1 font-display text-2xl font-semibold ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {hasBaseline
              ? formatPercentage(
                  Math.abs(
                    summary.savingsPercentage
                  )
                )
              : "—"}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN COST COMPARISON COMPONENT                         */
/* ====================================================== */

const CostComparisonChart = ({
  report,
}: CostComparisonChartProps) => {
  return (
    <section
      id="cost-comparison"
      aria-labelledby="cost-comparison-heading"
      className="relative min-w-0 space-y-6"
    >
      {/* Section heading */}

      <AnalyticsHeader
        report={report}
      />

      {/* Primary analytics grid */}

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <SpendingComparison
          report={report}
        />

        <StrategyDistribution
          report={report}
        />
      </div>

      {/* Full-width annual projection */}

      <AnnualProjection
        report={report}
      />

      {/* Transparency strip */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-primary/10 bg-primary/[0.025] px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck
            size={17}
            className="text-primary"
          />

          <span className="text-[11px] text-muted">
            Transparent, report-driven financial
            visualizations.
          </span>
        </div>

        <span className="font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / FINANCIAL INTELLIGENCE
        </span>
      </div>
    </section>
  );
};

export default CostComparisonChart;