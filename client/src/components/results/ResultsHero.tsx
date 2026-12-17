import {
  useId,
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
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Activity,
  Check,
  CheckCircle2,
  ChartNoAxesCombined,
  CircleDollarSign,
  CalendarDays,
  Cpu,
  Layers3,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Minus,
  Zap,
  Fingerprint,
} from "lucide-react";

import { Link } from "react-router-dom";

import type {
  OptimizationReport,
  SavingsMetrics,
} from "../../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface ResultsHeroProps {
  report: OptimizationReport;

  onShare?: () => void;

  isSharing?: boolean;
}

interface SavingsReactorProps {
  summary: SavingsMetrics;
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

const compactCurrency = new Intl.NumberFormat(
  "en-US",
  {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 2,
  }
);

const dateFormatter = new Intl.DateTimeFormat(
  "en-US",
  {
    month: "short",
    day: "numeric",
    year: "numeric",
  }
);

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatCompactCurrency = (value: number) =>
  compactCurrency.format(value);

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

/* ====================================================== */
/* OPTIMIZATION PROGRESS                                  */
/* ====================================================== */

const OptimizationProgress = () => {
  const steps = [
    {
      number: "01",
      label: "Configure",
      completed: true,
    },
    {
      number: "02",
      label: "Analyze",
      completed: true,
    },
    {
      number: "03",
      label: "Optimize",
      completed: true,
    },
  ];

  return (
    <nav
      aria-label="Optimization progress"
      className="flex flex-wrap items-center gap-3 sm:gap-4"
    >
      {steps.map((step, index) => (
        <div
          key={step.number}
          className="flex items-center gap-3 sm:gap-4"
        >
          <div
            aria-current={
              index === steps.length - 1
                ? "step"
                : undefined
            }
            className="flex items-center gap-2"
          >
            <div
              className={`flex size-7 items-center justify-center rounded-lg border ${
                index === steps.length - 1
                  ? "border-primary bg-primary text-background"
                  : "border-primary/20 bg-primary/5 text-primary"
              }`}
            >
              <Check
                size={14}
                strokeWidth={2.5}
              />
            </div>

            <span
              className={`text-[11px] font-medium ${
                index === steps.length - 1
                  ? "text-primary"
                  : "text-muted"
              }`}
            >
              {step.label}
            </span>

            <span className="sr-only">
              Completed
            </span>
          </div>

          {index < steps.length - 1 && (
            <div
              aria-hidden="true"
              className="h-px w-5 bg-primary/25 sm:w-8"
            />
          )}
        </div>
      ))}
    </nav>
  );
};

/* ====================================================== */
/* RESULTS BACKGROUND                                     */
/* ====================================================== */

const HeroBackground = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
  >
    {/* Technical grid */}

    <div className="absolute inset-0 bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)] [background-size:40px_40px] [mask-image:linear-gradient(90deg,transparent,black)]" />

    {/* Main illumination */}

    <div className="absolute -top-32 -right-32 size-[500px] rounded-full bg-primary/[0.055] blur-[130px]" />

    {/* Lower illumination */}

    <div className="absolute -bottom-48 left-1/3 size-[400px] rounded-full bg-primary/[0.025] blur-[120px]" />

    {/* Top border illumination */}

    <div className="absolute inset-x-20 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

    {/* Technical corner decorations */}

    <div className="absolute top-5 right-5 size-5 border-t border-r border-primary/25" />

    <div className="absolute bottom-5 left-5 size-5 border-b border-l border-primary/25" />
  </div>
);

/* ====================================================== */
/* SAVINGS RING                                           */
/* ====================================================== */

const SavingsRing = ({
  percentage,
  positive,
}: {
  percentage: number;
  positive: boolean;
}) => {
  const reduceMotion = useReducedMotion();

  const gradientId = useId();

  const radius = 91;

  const circumference =
    2 * Math.PI * radius;

  const progress = Math.min(
    100,
    Math.max(0, percentage)
  );

  const offset =
    circumference -
    (progress / 100) * circumference;

  return (
    <svg
      viewBox="0 0 220 220"
      aria-hidden="true"
      className="absolute inset-0 size-full overflow-visible"
    >
      <defs>
        <linearGradient
          id={gradientId}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="100%"
        >
          <stop
            offset="0%"
            stopColor="#C2F527"
            stopOpacity="0.35"
          />

          <stop
            offset="100%"
            stopColor="#C2F527"
          />
        </linearGradient>
      </defs>

      {/* Outer technical ring */}

      <circle
        cx="110"
        cy="110"
        r="106"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.6"
        strokeDasharray="2 7"
        className="text-primary/25"
      />

      {/* Track */}

      <circle
        cx="110"
        cy="110"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        className="text-white/5"
      />

      {/* Savings progress */}

      <motion.circle
        cx="110"
        cy="110"
        r={radius}
        fill="none"
        stroke={
          positive
            ? `url(#${gradientId})`
            : "#71717A"
        }
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{
          strokeDashoffset: reduceMotion
            ? offset
            : circumference,
        }}
        animate={{
          strokeDashoffset: offset,
        }}
        transition={{
          duration: reduceMotion ? 0 : 1.5,
          ease,
        }}
        transform="rotate(-90 110 110)"
        className={
          positive
            ? "drop-shadow-[0_0_8px_#C2F52770]"
            : ""
        }
      />

      {/* Inner technical ring */}

      <circle
        cx="110"
        cy="110"
        r="76"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.7"
        className="text-primary/15"
      />
    </svg>
  );
};

/* ====================================================== */
/* FLOATING COST CARD                                     */
/* ====================================================== */

const FloatingCostCard = ({
  label,
  value,
  optimized = false,
  className = "",
}: {
  label: string;
  value: number;
  optimized?: boolean;
  className?: string;
}) => {
  const reduceMotion = useReducedMotion();

  const Icon = optimized
    ? Zap
    : CircleDollarSign;

  return (
    <motion.div
      animate={
        reduceMotion
          ? undefined
          : {
              y: optimized
                ? [0, -6, 0]
                : [0, 6, 0],
            }
      }
      transition={{
        duration: 4,
        repeat: 1,
        ease: "easeInOut",
      }}
      className={`absolute z-20 min-w-[130px] rounded-2xl border bg-background/95 p-3.5 shadow-2xl backdrop-blur-xl ${
        optimized
          ? "border-primary/25"
          : "border-white/10"
      } ${className}`}
    >
      <div className="flex items-center gap-2">
        <div
          className={`flex size-7 items-center justify-center rounded-lg border ${
            optimized
              ? "border-primary/20 bg-primary/5 text-primary"
              : "border-border bg-surface text-muted"
          }`}
        >
          <Icon size={14} />
        </div>

        <span className="text-[10px] text-muted">
          {label}
        </span>
      </div>

      <p
        title={formatCurrency(value)}
        className={`mt-3 font-display text-xl font-semibold tracking-tight ${
          optimized
            ? "text-primary"
            : "text-foreground"
        }`}
      >
        {formatCompactCurrency(value)}
      </p>

      <p className="mt-1 font-mono text-[8px] tracking-wider text-muted">
        USD / MONTH
      </p>
    </motion.div>
  );
};

/* ====================================================== */
/* 3D SAVINGS REACTOR                                     */
/* ====================================================== */

const SavingsReactor = ({
  summary,
}: SavingsReactorProps) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);

  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(200);

  const mouseY = useMotionValue(200);

  const springX = useSpring(rotateX, {
    stiffness: 100,
    damping: 22,
    mass: 0.8,
  });

  const springY = useSpring(rotateY, {
    stiffness: 100,
    damping: 22,
    mass: 0.8,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      260px circle at ${mouseX}px ${mouseY}px,
      #C2F52712,
      transparent 80%
    )
  `;

  const positive = summary.monthlySavings > 0;

  const negative = summary.monthlySavings < 0;

  const percentageDefined =
    summary.currentMonthlyCost > 0;

  const percentageLabel = percentageDefined
    ? formatPercentage(
        Math.abs(summary.savingsPercentage)
      )
    : "—";

  const StatusIcon = positive
    ? TrendingDown
    : negative
      ? TrendingUp
      : Minus;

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
      -(y / rect.height - 0.5) * 22
    );

    rotateY.set(
      (x / rect.width - 0.5) * 22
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
      className="group relative isolate flex min-h-[380px] items-center justify-center overflow-hidden rounded-[28px] border border-white/5 bg-background/40 sm:min-h-[420px]"
      style={{ perspective: 1200 }}
    >
      {/* Interactive spotlight */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Ambient core illumination */}

      <div
        aria-hidden="true"
        className="absolute size-64 rounded-full bg-primary/[0.075] blur-[100px]"
      />

      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(#C2F52706_1px,transparent_1px),linear-gradient(90deg,#C2F52706_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
      />

      {/* Orbital rings */}

      {[250, 290, 330].map(
        (size, index) => (
          <motion.div
            key={size}
            aria-hidden="true"
            animate={
              reduceMotion
                ? undefined
                : {
                    rotate:
                      index % 2 === 0
                        ? 360
                        : -360,
                  }
            }
            transition={{
              duration: 20 + index * 10,
              repeat: 1,
              ease: "linear",
            }}
            style={{
              width: size,
              height: size,
            }}
            className="absolute rounded-full border border-dashed border-primary/10"
          >
            <div className="absolute top-0 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
          </motion.div>
        )
      )}

      {/* Technical crosshair */}

      <div
        aria-hidden="true"
        className="absolute h-px w-full bg-linear-to-r from-transparent via-primary/15 to-transparent"
      />

      <div
        aria-hidden="true"
        className="absolute h-full w-px bg-linear-to-b from-transparent via-primary/15 to-transparent"
      />

      {/* Reactor assembly */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="relative size-[210px] sm:size-[250px]"
      >
        {/* Rear metallic plate */}

        <div
          aria-hidden="true"
          style={{
            transform: "translateZ(-45px)",
          }}
          className="absolute inset-3 rounded-full border border-primary/10 bg-background shadow-[0_25px_60px_#00000080]"
        />

        {/* Secondary depth plate */}

        <div
          aria-hidden="true"
          style={{
            transform: "translateZ(-25px)",
          }}
          className="absolute inset-2 rounded-full border border-primary/15 bg-surface"
        />

        {/* Front plate */}

        <div
          aria-hidden="true"
          className="absolute inset-1 rounded-full border border-primary/20 bg-linear-to-br from-surface via-background to-surface shadow-[inset_0_0_30px_#C2F52708]"
        />

        {/* Savings ring */}

        <SavingsRing
          percentage={
            percentageDefined
              ? summary.savingsPercentage
              : 0
          }
          positive={positive}
        />

        {/* Reactor content */}

        <div
          style={{
            transform: "translateZ(20px)",
          }}
          className="absolute inset-0 flex flex-col items-center justify-center"
        >
          <div
            className={`mb-3 flex size-10 items-center justify-center rounded-xl border ${
              positive
                ? "border-primary/20 bg-primary/5 text-primary"
                : negative
                  ? "border-amber-400/20 bg-amber-400/5 text-amber-300"
                  : "border-border bg-surface text-muted"
            }`}
          >
            <StatusIcon
              size={21}
              strokeWidth={1.7}
            />
          </div>

          <motion.p
            key={percentageLabel}
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    scale: 0.9,
                  }
            }
            animate={{
              opacity: 1,
              scale: 1,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.6,
              ease,
            }}
            className={`font-display font-semibold tracking-[-0.07em] ${
              percentageLabel.length > 6
                ? "text-3xl"
                : "text-4xl sm:text-5xl"
            } ${
              positive
                ? "text-primary drop-shadow-[0_0_20px_#C2F52730]"
                : negative
                  ? "text-amber-300"
                  : "text-foreground"
            }`}
          >
            {percentageLabel}
          </motion.p>

          <p className="mt-2 font-mono text-[9px] tracking-[0.15em] text-muted">
            {!percentageDefined
              ? "NO BASELINE"
              : positive
                ? "COST REDUCTION"
                : negative
                  ? "COST INCREASE"
                  : "NO CHANGE"}
          </p>
        </div>
      </motion.div>

      {/* Floating current cost */}

      <FloatingCostCard
        label="Current Cost"
        value={summary.currentMonthlyCost}
        className="top-5 left-3 sm:top-7 sm:left-5"
      />

      {/* Floating optimized cost */}

      <FloatingCostCard
        label="Optimized Cost"
        value={summary.optimizedMonthlyCost}
        optimized={positive}
        className="right-3 bottom-10 sm:right-5 sm:bottom-12"
      />

      {/* Reactor status */}

      <div className="absolute top-4 right-4 hidden items-center gap-2 sm:flex">
        <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]" />

        <span className="font-mono text-[8px] tracking-widest text-muted">
          ANALYSIS COMPLETE
        </span>
      </div>

      {/* Technical identifier */}

      <div className="absolute bottom-4 left-4 font-mono text-[8px] tracking-widest text-muted/70">
        TW / SAVINGS-REACTOR
      </div>
    </div>
  );
};

/* ====================================================== */
/* FINANCIAL HIGHLIGHT                                    */
/* ====================================================== */

const FinancialHighlight = ({
  summary,
}: {
  summary: SavingsMetrics;
}) => {
  const reduceMotion = useReducedMotion();

  const positive = summary.monthlySavings > 0;

  const negative = summary.monthlySavings < 0;

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              y: 12,
            }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.6,
        delay: reduceMotion ? 0 : 0.15,
        ease,
      }}
      className={`relative isolate overflow-hidden rounded-2xl border p-5 ${
        positive
          ? "border-primary/15 bg-primary/[0.035]"
          : negative
            ? "border-amber-400/15 bg-amber-400/5"
            : "border-border bg-background/50"
      }`}
    >
      <div
        aria-hidden="true"
        className="absolute -top-16 -right-16 size-40 rounded-full bg-primary/5 blur-3xl"
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {negative ? (
              <TrendingUp
                size={16}
                className="text-amber-300"
              />
            ) : (
              <TrendingDown
                size={16}
                className="text-primary"
              />
            )}

            <span className="text-xs font-medium text-muted">
              {negative
                ? "Estimated Monthly Increase"
                : "Estimated Monthly Savings"}
            </span>
          </div>

          <p
            className={`mt-3 break-words font-display text-3xl font-semibold tracking-tight sm:text-4xl ${
              positive
                ? "text-primary"
                : negative
                  ? "text-amber-300"
                  : "text-foreground"
            }`}
          >
            {formatCurrency(
              Math.abs(summary.monthlySavings)
            )}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-background/50 px-4 py-3">
          <p className="text-[10px] text-muted">
            {negative
              ? "Annual Increase"
              : "Annual Savings"}
          </p>

          <p
            className={`mt-2 font-display text-xl font-semibold ${
              positive
                ? "text-primary"
                : negative
                  ? "text-amber-300"
                  : "text-foreground"
            }`}
          >
            {formatCurrency(
              Math.abs(summary.annualSavings)
            )}
          </p>
        </div>
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        Annual projection assumes consistent
        monthly usage and pricing for 12 months.
      </p>
    </motion.div>
  );
};

/* ====================================================== */
/* REPORT METADATA                                        */
/* ====================================================== */

const ReportMetadata = ({
  report,
}: {
  report: OptimizationReport;
}) => (
  <div className="grid gap-3 sm:grid-cols-2">
    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-primary/5 text-primary">
        <Fingerprint size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-[9px] text-muted">
          Report Reference
        </p>

        <p
          title={report.id}
          className="mt-1 truncate font-mono text-[10px] font-medium"
        >
          {report.id}
        </p>
      </div>
    </div>

    <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-background/40 p-3.5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/10 bg-primary/5 text-primary">
        <CalendarDays size={18} />
      </div>

      <div>
        <p className="text-[9px] text-muted">
          Generated On
        </p>

        <p className="mt-1 text-xs font-medium">
          {dateFormatter.format(
            new Date(report.createdAt)
          )}
        </p>
      </div>
    </div>
  </div>
);

/* ====================================================== */
/* INFRASTRUCTURE METRICS                                 */
/* ====================================================== */

const InfrastructureMetrics = ({
  report,
}: {
  report: OptimizationReport;
}) => {
  const metrics = [
    {
      icon: Layers3,
      value: report.metrics.totalWorkloads,
      label: "Workloads Analyzed",
    },
    {
      icon: Cpu,
      value: report.metrics.totalModels,
      label: "AI Models",
    },
    {
      icon: Activity,
      value: report.metrics.totalProviders,
      label: "AI Providers",
    },
    {
      icon: Zap,
      value: report.metrics.appliedStrategies,
      label: "Applied Strategies",
    },
  ];

  return (
    <div className="grid grid-cols-2 divide-y divide-border border-t border-border sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="group flex min-w-0 items-center gap-3 p-4 transition-colors hover:bg-primary/[0.025] sm:p-5"
        >
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/10 bg-primary/5 text-primary">
            <metric.icon
              size={19}
              strokeWidth={1.6}
            />
          </div>

          <div className="min-w-0">
            <p className="font-display text-xl font-semibold">
              {String(metric.value).padStart(
                2,
                "0"
              )}
            </p>

            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              {metric.label}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ====================================================== */
/* RESULT STATUS MESSAGE                                  */
/* ====================================================== */

const ResultStatusMessage = ({
  report,
}: {
  report: OptimizationReport;
}) => {
  const { messaging } = report;

  const neutral =
    messaging.outcome === "already-efficient" ||
    messaging.outcome === "low-spend" ||
    messaging.outcome === "no-savings";

  const Icon = neutral
    ? ShieldCheck
    : Sparkles;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-primary/10 bg-primary/[0.025] p-4">
      <Icon
        size={19}
        className="mt-0.5 shrink-0 text-primary"
      />

      <div className="min-w-0">
        <p className="text-xs font-semibold">
          {messaging.headline}
        </p>

        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          {messaging.description}
        </p>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN RESULTS HERO                                      */
/* ====================================================== */

const ResultsHero = ({
  report,
  onShare,
  isSharing = false,
}: ResultsHeroProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="results-hero"
      aria-labelledby="results-hero-heading"
      className="relative min-w-0 space-y-5"
    >
      {/* ================================================ */}
      {/* TOP NAVIGATION                                   */}
      {/* ================================================ */}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2.5 text-xs"
        >
          <Link
            to="/"
            className="text-muted transition-colors hover:text-primary"
          >
            Home
          </Link>

          <span
            aria-hidden="true"
            className="text-muted/40"
          >
            /
          </span>

          <Link
            to="/optimizer"
            className="text-muted transition-colors hover:text-primary"
          >
            Optimizer
          </Link>

          <span
            aria-hidden="true"
            className="text-muted/40"
          >
            /
          </span>

          <span
            aria-current="page"
            className="font-medium text-primary"
          >
            Results
          </span>
        </nav>

        <OptimizationProgress />
      </div>

      {/* ================================================ */}
      {/* MAIN HERO PANEL                                  */}
      {/* ================================================ */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 20,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          ease,
        }}
        className="relative isolate overflow-hidden rounded-[30px] border border-primary/15 bg-linear-to-br from-surface/90 to-background shadow-[0_25px_80px_#00000035]"
      >
        <HeroBackground />

        <div className="grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:p-10">

          {/* ============================================ */}
          {/* LEFT CONTENT                                 */}
          {/* ============================================ */}

          <div className="min-w-0">

            {/* Status badges */}

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5">
                <ChartNoAxesCombined
                  size={14}
                  className="text-primary"
                />

                <span className="font-mono text-[9px] tracking-widest text-primary">
                  COST INTELLIGENCE REPORT
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/50 px-3 py-1.5">
                <CheckCircle2
                  size={13}
                  className="text-primary"
                />

                <span className="text-[10px] text-muted">
                  Analysis Complete
                </span>
              </span>
            </div>

            {/* Heading */}

            <h1
              id="results-hero-heading"
              className="mt-7 font-display text-[clamp(2.5rem,5vw,4.75rem)] font-semibold leading-[1.03] tracking-[-0.055em]"
            >
              Your AI costs.

              <br />

              <span className="bg-linear-to-r from-primary via-[#DDFD83] to-primary bg-clip-text text-transparent">
                Reimagined.
              </span>
            </h1>

            {/* Description */}

            <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Your infrastructure, analyzed.
              Explore your estimated spending,
              compare optimization strategies
              and discover opportunities to
              build more efficiently.
            </p>

            {/* Financial highlight */}

            <div className="mt-7">
              <FinancialHighlight
                summary={report.summary}
              />
            </div>

            {/* Conditional result message */}

            <div className="mt-4">
              <ResultStatusMessage
                report={report}
              />
            </div>

            {/* Actions */}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                disabled={
                  !onShare || isSharing
                }
                onClick={onShare}
                whileHover={
                  reduceMotion ||
                  !onShare ||
                  isSharing
                    ? undefined
                    : {
                        y: -3,
                        scale: 1.015,
                      }
                }
                whileTap={
                  reduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-xl bg-primary px-5 text-sm font-semibold text-background shadow-[0_4px_0_#789A16,0_0_30px_#C2F52720] transition-shadow hover:shadow-[0_4px_0_#789A16,0_0_40px_#C2F52740] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Share2 size={17} />

                {isSharing
                  ? "Creating Report..."
                  : "Share Report"}

                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
                />
              </motion.button>

              <Link
                to="/optimizer"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-background/50 px-5 text-sm font-medium text-foreground transition-colors hover:border-primary/25 hover:text-primary"
              >
                <ArrowLeft size={16} />

                Edit Workloads
              </Link>
            </div>

            {/* Trust indicators */}

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
              {[
                "Source-linked pricing",
                "Deterministic analysis",
                "Transparent assumptions",
              ].map((label) => (
                <span
                  key={label}
                  className="flex items-center gap-2 text-[10px] text-muted"
                >
                  <ShieldCheck
                    size={14}
                    className="text-primary"
                  />

                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* ============================================ */}
          {/* RIGHT 3D VISUALIZATION                       */}
          {/* ============================================ */}

          <div className="min-w-0 space-y-4">
            <SavingsReactor
              summary={report.summary}
            />

            <ReportMetadata
              report={report}
            />
          </div>
        </div>

        {/* ============================================== */}
        {/* BOTTOM INFRASTRUCTURE METRICS                  */}
        {/* ============================================== */}

        <InfrastructureMetrics
          report={report}
        />
      </motion.div>

      {/* ================================================ */}
      {/* TRANSPARENCY STRIP                               */}
      {/* ================================================ */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-surface/40 px-4 py-3.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <ShieldCheck
            size={17}
            className="shrink-0 text-primary"
          />

          <p className="text-[11px] leading-relaxed text-muted">
            Estimates are based on configured usage,
            model pricing and documented optimization
            assumptions.
          </p>
        </div>

        <Link
          to="/methodology"
          className="group inline-flex shrink-0 items-center gap-2 text-[11px] font-medium text-primary"
        >
          View Methodology

          <ArrowRight
            size={14}
            className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
          />
        </Link>
      </div>
    </section>
  );
};

export default ResultsHero;