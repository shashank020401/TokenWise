import {
  useEffect,
  useState,
  type PointerEvent,
} from "react";

import {
  animate,
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Wallet,
  Cpu,
  TrendingDown,
  TrendingUp,
  CalendarDays,
  ArrowDownRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  Activity,
  ShieldCheck,
  Zap,
  Minus,
  type LucideIcon,
} from "lucide-react";

import type {
  SavingsMetrics,
} from "../../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface SavingsOverviewProps {
  summary: SavingsMetrics;
}

type MetricTone =
  | "neutral"
  | "primary"
  | "warning";

interface FinancialMetricProps {
  number: string;
  label: string;
  value: number;
  description: string;
  icon: LucideIcon;
  tone?: MetricTone;
  period: string;
  badge?: string;
  index: number;
}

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

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

const toneConfig = {
  neutral: {
    border: "border-border",
    text: "text-foreground",
    icon: "text-muted",
    iconBackground: "bg-white/[0.035]",
    iconBorder: "border-white/10",
    glow: "#FFFFFF08",
    accent: "#A1A1AA",
    badge: "border-border bg-background text-muted",
  },

  primary: {
    border: "border-primary/20",
    text: "text-primary",
    icon: "text-primary",
    iconBackground: "bg-primary/[0.07]",
    iconBorder: "border-primary/20",
    glow: "#C2F52715",
    accent: "#C2F527",
    badge:
      "border-primary/15 bg-primary/5 text-primary",
  },

  warning: {
    border: "border-amber-400/20",
    text: "text-amber-300",
    icon: "text-amber-300",
    iconBackground: "bg-amber-400/5",
    iconBorder: "border-amber-400/20",
    glow: "#FBBF2410",
    accent: "#FBBF24",
    badge:
      "border-amber-400/15 bg-amber-400/5 text-amber-300",
  },
};

/* ====================================================== */
/* ANIMATED CURRENCY                                      */
/* ====================================================== */

const AnimatedCurrency = ({
  value,
}: {
  value: number;
}) => {
  const reduceMotion = useReducedMotion();

  const [displayValue, setDisplayValue] =
    useState(value);

  useEffect(() => {
    if (reduceMotion) return;

    const animation = animate(0, value, {
      duration: 1.1,
      ease,

      onUpdate: (latest) => {
        setDisplayValue(latest);
      },
    });

    return () => animation.stop();
  }, [value, reduceMotion]);

  return (
    <>
      <span className="sr-only">
        {formatCurrency(value)}
      </span>

      <span
        aria-hidden="true"
        className="tabular-nums"
      >
        {formatCurrency(
          reduceMotion ? value : displayValue
        )}
      </span>
    </>
  );
};

/* ====================================================== */
/* 3D METRIC EMBLEM                                       */
/* ====================================================== */

const MetricEmblem = ({
  icon: Icon,
  tone,
}: {
  icon: LucideIcon;
  tone: MetricTone;
}) => {
  const reduceMotion = useReducedMotion();

  const config = toneConfig[tone];

  return (
    <motion.div
      aria-hidden="true"
      whileHover={
        reduceMotion
          ? undefined
          : {
              rotateX: -12,
              rotateY: 15,
              y: -3,
            }
      }
      transition={{
        type: "spring",
        stiffness: 220,
        damping: 18,
      }}
      style={{
        transformStyle: "preserve-3d",
      }}
      className="relative size-14 shrink-0"
    >
      {/* Rear metallic plate */}

      <div
        style={{
          transform: "translateZ(-12px)",
        }}
        className={`absolute inset-0 translate-y-2 rounded-[18px] border bg-background ${config.iconBorder}`}
      />

      {/* Middle plate */}

      <div
        style={{
          transform: "translateZ(-6px)",
        }}
        className={`absolute inset-0 translate-y-1 rounded-[18px] border bg-surface ${config.iconBorder}`}
      />

      {/* Front plate */}

      <div
        className={`absolute inset-0 flex items-center justify-center rounded-[18px] border bg-linear-to-br from-surface to-background ${config.iconBorder}`}
      >
        <div
          className={`absolute inset-0 rounded-[18px] ${config.iconBackground}`}
        />

        <Icon
          size={25}
          strokeWidth={1.65}
          className={`relative ${config.icon}`}
          style={{
            filter: `drop-shadow(0 0 8px ${config.glow})`,
          }}
        />

        {/* Metallic highlight */}

        <div className="absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent" />
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* INTERACTIVE FINANCIAL CARD                             */
/* ====================================================== */

const FinancialMetric = ({
  number,
  label,
  value,
  description,
  icon,
  tone = "neutral",
  period,
  badge,
  index,
}: FinancialMetricProps) => {
  const reduceMotion = useReducedMotion();

  const config = toneConfig[tone];

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 140,
    damping: 22,
    mass: 0.7,
  });

  const springY = useSpring(rotateY, {
    stiffness: 140,
    damping: 22,
    mass: 0.7,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      280px circle at ${mouseX}px ${mouseY}px,
      ${config.glow},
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
      -(y / rect.height - 0.5) * 12
    );

    rotateY.set(
      (x / rect.width - 0.5) * 12
    );
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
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
        delay: reduceMotion ? 0 : index * 0.08,
        ease,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      onPointerCancel={resetTilt}
      style={{ perspective: 1000 }}
      className="group relative min-w-0"
    >
      <motion.article
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className={`relative isolate flex h-full min-h-[265px] flex-col overflow-hidden rounded-[24px] border bg-linear-to-br from-surface to-background p-5 shadow-[0_5px_0_#ffffff03,0_15px_40px_#00000025] sm:p-6 ${config.border}`}
      >
        {/* Interactive lighting */}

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
          style={{
            backgroundColor: config.glow,
          }}
          className="pointer-events-none absolute -top-20 -right-20 -z-10 size-48 rounded-full blur-[70px]"
        />

        {/* Technical grid */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(135deg,transparent_40%,black)]"
        />

        {/* Top metallic reflection */}

        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px"
          style={{
            background: `linear-gradient(90deg, transparent, ${config.accent}45, transparent)`,
          }}
        />

        {/* Technical corner */}

        <div
          aria-hidden="true"
          className="absolute right-3 bottom-3 size-4 border-r border-b border-white/10"
        />

        {/* Card header */}

        <div className="flex items-start justify-between gap-3">
          <MetricEmblem
            icon={icon}
            tone={tone}
          />

          <div className="flex flex-col items-end gap-2">
            <span className="font-mono text-[9px] tracking-widest text-muted">
              KPI / {number}
            </span>

            {badge && (
              <span
                className={`rounded-md border px-2 py-1 font-mono text-[9px] ${config.badge}`}
              >
                {badge}
              </span>
            )}
          </div>
        </div>

        {/* Metric label */}

        <h3 className="mt-7 text-xs font-medium text-muted sm:text-sm">
          {label}
        </h3>

        {/* Financial value */}

        <p
          className={`mt-3 break-all font-display text-[clamp(1.75rem,2.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.055em] ${config.text}`}
        >
          <AnimatedCurrency
            key={value}
            value={value}
          />
        </p>

        <span className="mt-2 font-mono text-[9px] tracking-widest text-muted">
          USD / {period}
        </span>

        {/* Description */}

        <p className="mt-4 flex-1 text-[11px] leading-relaxed text-muted">
          {description}
        </p>

        {/* Technical footer */}

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <span
              className="size-1.5 rounded-full"
              style={{
                backgroundColor: config.accent,
                boxShadow: `0 0 8px ${config.accent}40`,
              }}
            />

            <span className="font-mono text-[8px] tracking-widest text-muted">
              ESTIMATED
            </span>
          </div>

          <Activity
            size={15}
            strokeWidth={1.5}
            className={config.icon}
          />
        </div>
      </motion.article>
    </motion.div>
  );
};

/* ====================================================== */
/* COST COMPOSITION BAR                                   */
/* ====================================================== */

const CostCompositionBar = ({
  summary,
}: SavingsOverviewProps) => {
  const reduceMotion = useReducedMotion();

  const maximumCost = Math.max(
    summary.currentMonthlyCost,
    summary.optimizedMonthlyCost
  );

  const currentWidth =
    maximumCost > 0
      ? (
          summary.currentMonthlyCost /
          maximumCost
        ) * 100
      : 0;

  const optimizedWidth =
    maximumCost > 0
      ? (
          summary.optimizedMonthlyCost /
          maximumCost
        ) * 100
      : 0;

  const negative =
    summary.monthlySavings < 0;

  const rows = [
    {
      label: "Current Spending",
      value: summary.currentMonthlyCost,
      percentage: currentWidth,
      color: "bg-zinc-500",
    },
    {
      label: "Optimized Spending",
      value: summary.optimizedMonthlyCost,
      percentage: optimizedWidth,
      color: negative
        ? "bg-amber-400"
        : "bg-primary",
    },
  ];

  return (
    <div className="min-w-0 space-y-5">
      {rows.map((row) => (
        <div key={row.label}>
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted">
              {row.label}
            </span>

            <span className="font-mono text-xs font-medium">
              {formatCurrency(row.value)}
            </span>
          </div>

          <div
            role="meter"
            aria-label={row.label}
            aria-valuemin={0}
            aria-valuemax={maximumCost || 1}
            aria-valuenow={row.value}
            aria-valuetext={formatCurrency(
              row.value
            )}
            className="relative h-3 overflow-hidden rounded-md border border-white/5 bg-background"
          >
            <motion.div
              initial={{
                width: reduceMotion
                  ? `${row.percentage}%`
                  : 0,
              }}
              whileInView={{
                width: `${row.percentage}%`,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 1,
                ease,
              }}
              className={`relative h-full rounded-sm ${row.color}`}
            >
              <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent,transparent_9px,#00000012_9px,#00000012_10px)]" />
            </motion.div>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ====================================================== */
/* COST EFFICIENCY CORE                                   */
/* ====================================================== */

const EfficiencyCore = ({
  summary,
}: SavingsOverviewProps) => {
  const reduceMotion = useReducedMotion();

  const positive =
    summary.monthlySavings > 0;

  const negative =
    summary.monthlySavings < 0;

  const hasBaseline =
    summary.currentMonthlyCost > 0;

  const Icon = positive
    ? ArrowDownRight
    : negative
      ? ArrowUpRight
      : Minus;

  return (
    <div
      className="relative flex min-h-[160px] items-center justify-center"
      style={{ perspective: 800 }}
    >
      {/* Ambient glow */}

      <div
        aria-hidden="true"
        className={`absolute size-32 rounded-full blur-[60px] ${
          negative
            ? "bg-amber-400/10"
            : positive
              ? "bg-primary/10"
              : "bg-white/5"
        }`}
      />

      {/* Orbital ring */}

      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion
            ? undefined
            : { rotate: 360 }
        }
        transition={{
          duration: 18,
          ease: "linear",
        }}
        className="absolute size-36 rounded-full border border-dashed border-primary/15"
      >
        <div className="absolute top-0 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_10px_#C2F527]" />
      </motion.div>

      {/* Layered circular processor */}

      <motion.div
        whileHover={
          reduceMotion
            ? undefined
            : {
                rotateX: 12,
                rotateY: -15,
                scale: 1.04,
              }
        }
        transition={{
          type: "spring",
          stiffness: 180,
          damping: 20,
        }}
        style={{
          transformStyle: "preserve-3d",
        }}
        className="relative size-28"
      >
        <div
          aria-hidden="true"
          style={{
            transform: "translateZ(-18px)",
          }}
          className="absolute inset-0 rounded-full border border-primary/10 bg-background shadow-2xl"
        />

        <div
          aria-hidden="true"
          style={{
            transform: "translateZ(-9px)",
          }}
          className="absolute inset-0 rounded-full border border-primary/15 bg-surface"
        />

        <div
          className={`absolute inset-0 flex flex-col items-center justify-center rounded-full border bg-linear-to-br from-surface to-background ${
            negative
              ? "border-amber-400/25"
              : "border-primary/25"
          }`}
        >
          <Icon
            size={22}
            strokeWidth={1.8}
            className={
              negative
                ? "text-amber-300"
                : positive
                  ? "text-primary"
                  : "text-muted"
            }
          />

          <p
            className={`mt-1 max-w-full break-all px-2 text-center font-display text-xl font-semibold tracking-tight ${
              negative
                ? "text-amber-300"
                : positive
                  ? "text-primary"
                  : "text-foreground"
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

          <span className="mt-1 font-mono text-[7px] tracking-wider text-muted">
            {!hasBaseline
              ? "NO BASELINE"
              : negative
                ? "INCREASE"
                : positive
                  ? "REDUCTION"
                  : "NO CHANGE"}
          </span>
        </div>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* EFFICIENCY ANALYSIS PANEL                              */
/* ====================================================== */

const EfficiencyAnalysis = ({
  summary,
}: SavingsOverviewProps) => {
  const reduceMotion = useReducedMotion();

  const positive =
    summary.monthlySavings > 0;

  const negative =
    summary.monthlySavings < 0;

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 15,
            }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.6,
        ease,
      }}
      className="relative isolate overflow-hidden rounded-[24px] border border-border bg-linear-to-br from-surface/80 to-background"
    >
      {/* Ambient lighting */}

      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 -z-10 size-64 rounded-full bg-primary/[0.035] blur-[100px]"
      />

      <div className="grid items-center gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.2fr)_180px]">
        {/* Left content */}

        <div className="min-w-0">
          <div className="inline-flex items-center gap-2 rounded-lg border border-primary/15 bg-primary/5 px-2.5 py-1.5">
            <Activity
              size={13}
              className="text-primary"
            />

            <span className="font-mono text-[9px] tracking-widest text-primary">
              COST EFFICIENCY
            </span>
          </div>

          <h3 className="mt-4 font-display text-xl font-semibold tracking-tight sm:text-2xl">
            {positive
              ? "More value. Less spending."
              : negative
                ? "Review your cost increase."
                : "Your costs remain unchanged."}
          </h3>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            {positive
              ? "The proposed optimization reduces estimated infrastructure spending based on your configured workloads."
              : negative
                ? "The proposed configuration costs more than your current baseline. Review the recommendations before making changes."
                : "The current analysis identifies no net financial difference between the existing and proposed configurations."}
          </p>
        </div>

        {/* Cost comparison */}

        <CostCompositionBar
          summary={summary}
        />

        {/* 3D efficiency core */}

        <EfficiencyCore
          summary={summary}
        />
      </div>

      {/* Bottom information strip */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/30 px-5 py-3.5 sm:px-7">
        <div className="flex items-center gap-2">
          <ShieldCheck
            size={15}
            className="text-primary"
          />

          <span className="text-[10px] text-muted">
            Calculated from your workload analysis
          </span>
        </div>

        <div className="flex items-center gap-2">
          <CalendarDays
            size={14}
            className="text-muted"
          />

          <span className="font-mono text-[9px] tracking-wider text-muted">
            12-MONTH PROJECTION
          </span>
        </div>
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* MAIN SAVINGS OVERVIEW                                  */
/* ====================================================== */

const SavingsOverview = ({
  summary,
}: SavingsOverviewProps) => {
  const positive =
    summary.monthlySavings > 0;

  const negative =
    summary.monthlySavings < 0;

  const hasBaseline =
    summary.currentMonthlyCost > 0;

  const savingsTone: MetricTone = positive
    ? "primary"
    : negative
      ? "warning"
      : "neutral";

  const percentageBadge = hasBaseline
    ? `${formatPercentage(
        Math.abs(summary.savingsPercentage)
      )} ${
        negative
          ? "INCREASE"
          : positive
            ? "LESS"
            : "CHANGE"
      }`
    : "NO BASELINE";

  const metrics: FinancialMetricProps[] = [
    {
      number: "01",
      label: "Current Monthly Cost",
      value: summary.currentMonthlyCost,
      description:
        "Estimated monthly spending using your existing models and workload configuration.",
      icon: Wallet,
      tone: "neutral",
      period: "MONTH",
      badge: "BASELINE",
      index: 0,
    },

    {
      number: "02",
      label: "Optimized Monthly Cost",
      value: summary.optimizedMonthlyCost,
      description:
        "Projected monthly spending after applying the selected optimization strategies.",
      icon: Cpu,
      tone: savingsTone,
      period: "MONTH",
      badge: percentageBadge,
      index: 1,
    },

    {
      number: "03",
      label: negative
        ? "Monthly Cost Increase"
        : "Monthly Savings",
      value: Math.abs(summary.monthlySavings),
      description: negative
        ? "Additional monthly spending under the proposed configuration."
        : "Estimated monthly financial benefit from your optimization opportunities.",
      icon: negative
        ? TrendingUp
        : positive
          ? TrendingDown
          : Minus,
      tone: savingsTone,
      period: "MONTH",
      badge: positive
        ? "POTENTIAL SAVINGS"
        : negative
          ? "REVIEW"
          : "NO CHANGE",
      index: 2,
    },

    {
      number: "04",
      label: negative
        ? "Annual Cost Increase"
        : "Annual Savings",
      value: Math.abs(summary.annualSavings),
      description:
        "Projected financial difference over twelve months, assuming consistent usage and pricing.",
      icon: CircleDollarSign,
      tone: savingsTone,
      period: "YEAR",
      badge: "12 MONTHS",
      index: 3,
    },
  ];

  return (
    <section
      id="savings-overview"
      aria-labelledby="savings-overview-heading"
      className="relative min-w-0 space-y-6"
    >
      {/* ================================================ */}
      {/* SECTION HEADER                                   */}
      {/* ================================================ */}

      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
            <ChartNoAxesCombined
              size={14}
              className="text-primary"
            />

            <span className="font-mono text-[9px] tracking-[0.15em] text-primary">
              FINANCIAL INTELLIGENCE
            </span>
          </div>

          <h2
            id="savings-overview-heading"
            className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
          >
            Your numbers.

            <span className="text-primary">
              {" "}Your advantage.
            </span>
          </h2>

          <p className="mt-3 max-w-xl text-xs leading-relaxed text-muted sm:text-sm">
            A transparent overview of your current
            infrastructure costs, optimized spending
            and potential financial impact.
          </p>
        </div>

        {/* Currency indicator */}

        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 px-4 py-3">
          <div className="flex size-8 items-center justify-center rounded-lg border border-primary/10 bg-primary/5 text-primary">
            <CircleDollarSign size={17} />
          </div>

          <div>
            <p className="font-mono text-[9px] tracking-wider text-muted">
              REPORT CURRENCY
            </p>

            <p className="mt-1 text-xs font-semibold">
              USD — US Dollar
            </p>
          </div>
        </div>
      </div>

      {/* ================================================ */}
      {/* FINANCIAL KPI GRID                               */}
      {/* ================================================ */}

      <div className="grid items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <FinancialMetric
            key={metric.number}
            {...metric}
          />
        ))}
      </div>

      {/* ================================================ */}
      {/* EFFICIENCY ANALYSIS                              */}
      {/* ================================================ */}

      <EfficiencyAnalysis
        summary={summary}
      />

      {/* ================================================ */}
      {/* ANNUAL PROJECTION NOTE                           */}
      {/* ================================================ */}

      <div className="flex items-start gap-3 rounded-xl border border-border bg-surface/30 px-4 py-3.5">
        <Zap
          size={16}
          strokeWidth={1.7}
          className="mt-0.5 shrink-0 text-primary"
        />

        <p className="text-[11px] leading-relaxed text-muted">
          All financial values are estimates based on
          configured usage, model pricing and applied
          optimization strategies. Annual projections
          assume unchanged monthly usage and pricing.
          Actual provider charges may vary.
        </p>
      </div>
    </section>
  );
};

export default SavingsOverview;