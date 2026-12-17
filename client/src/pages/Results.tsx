import { useEffect } from "react";

import { motion, useReducedMotion } from "motion/react";

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Layers3,
  ChartNoAxesCombined,
  Activity,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  RefreshCw,
  LoaderCircle,
  FileQuestion,
  CheckCircle2,
  Info,
  Zap,
  CircleDollarSign,
  LockKeyhole,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";

/* ====================================================== */
/* RESULTS COMPONENTS                                     */
/* ====================================================== */

import ResultsHero from "../components/results/ResultsHero";
import SavingsOverview from "../components/results/SavingsOverview";
import CostComparisonChart from "../components/results/CostComparisonChart";
import WorkloadBreakdown from "../components/results/WorkloadBreakdown";
import ModelAlternatives from "../components/results/ModelAlternatives";
import OptimizationRecommendations from "../components/results/OptimizationRecommendations";
import LeadCapture from "../components/results/LeadCapture";
import ShareReport from "../components/results/ShareReport";

/* ====================================================== */
/* HOOKS & TYPES                                          */
/* ====================================================== */

import useOptimizationResults from "../hooks/useOptimizationResults";

import type { OptimizationReport } from "../types/results";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const ANALYSIS_AVAILABLE = import.meta.env.VITE_ANALYSIS_ENABLED === "true";

type ResultsController = ReturnType<typeof useOptimizationResults>;

/* ====================================================== */
/* BACKGROUND                                             */
/* ====================================================== */

const ResultsBackground = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
  >
    {/* Technical grid */}

    <div className="absolute inset-0 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:48px_48px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" />

    {/* Ambient lighting */}

    <div className="absolute -top-40 right-0 size-[600px] rounded-full bg-primary/[0.035] blur-[150px]" />

    <div className="absolute top-[35%] -left-64 size-[500px] rounded-full bg-primary/[0.025] blur-[140px]" />

    <div className="absolute right-0 bottom-0 size-[450px] rounded-full bg-primary/[0.025] blur-[150px]" />
  </div>
);

/* ====================================================== */
/* BREADCRUMB                                             */
/* ====================================================== */

const ResultsBreadcrumb = () => (
  <nav
    aria-label="Breadcrumb"
    className="flex flex-wrap items-center gap-2 text-xs text-muted"
  >
    <Link to="/" className="transition-colors hover:text-primary">
      Home
    </Link>

    <span aria-hidden="true">/</span>

    <Link to="/optimizer" className="transition-colors hover:text-primary">
      Optimizer
    </Link>

    <span aria-hidden="true">/</span>

    <span aria-current="page" className="text-primary">
      Results
    </span>
  </nav>
);

/* ====================================================== */
/* 3D ANALYTICS PROCESSOR                                 */
/* ====================================================== */

const AnalyticsProcessor = ({ loading = false }: { loading?: boolean }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative flex h-[300px] items-center justify-center overflow-hidden sm:h-[350px]"
      style={{ perspective: 1200 }}
    >
      {/* Ambient glow */}

      <div className="absolute size-64 rounded-full bg-primary/10 blur-[100px]" />

      {/* Technical grid */}

      <div className="absolute inset-0 bg-[linear-gradient(#C2F52708_1px,transparent_1px),linear-gradient(90deg,#C2F52708_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* Orbital rings */}

      {[160, 220, 280].map((size, index) => (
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
          <span className="absolute top-0 left-1/2 size-2 rounded-full bg-primary shadow-[0_0_16px_#C2F527]" />
        </motion.div>
      ))}

      {/* Metallic processor */}

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={{
          duration: 5,
          repeat: 1,
          ease: "easeInOut",
        }}
        style={{
          rotateX: 35,
          rotateZ: -15,
          transformStyle: "preserve-3d",
        }}
        className="relative size-40"
      >
        {[48, 36, 24, 12].map((depth, index) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(-${depth}px)`,
            }}
            className={`absolute inset-0 rounded-[32px] border border-primary/15 ${
              index % 2 === 0 ? "bg-background" : "bg-surface"
            }`}
          />
        ))}

        <div className="absolute inset-0 rounded-[32px] border border-primary/30 bg-linear-to-br from-primary/15 via-surface to-background shadow-[0_0_60px_#C2F52720]" />

        <div className="absolute inset-5 flex items-center justify-center rounded-[24px] border border-primary/20 bg-background shadow-[0_0_30px_#C2F52715]">
          {loading ? (
            <LoaderCircle
              size={48}
              strokeWidth={1.4}
              className={`text-primary ${reduceMotion ? "" : "animate-spin"}`}
            />
          ) : (
            <ChartNoAxesCombined
              size={48}
              strokeWidth={1.4}
              className="text-primary drop-shadow-[0_0_16px_#C2F52760]"
            />
          )}
        </div>
      </motion.div>

      {/* Floating cards */}

      <div className="absolute top-8 right-2 rounded-xl border border-primary/15 bg-background/95 p-3 shadow-xl sm:right-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <Activity size={18} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">INTELLIGENCE</p>

            <p className="mt-1 text-xs font-medium">Cost Analytics</p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-2 rounded-xl border border-border bg-background/95 p-3 shadow-xl sm:left-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <Layers3 size={18} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">OPTIMIZATION</p>

            <p className="mt-1 text-xs font-medium">Model Intelligence</p>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* FALLBACK HERO                                          */
/* ====================================================== */

const ResultsFallbackHero = ({ loading = false }: { loading?: boolean }) => (
  <div className="relative isolate overflow-hidden rounded-[30px] border border-border bg-linear-to-br from-surface via-background to-background">
    <div className="absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

    <div className="grid items-center gap-6 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Sparkles size={14} className="text-primary" />

          <span className="font-mono text-[9px] tracking-widest text-primary">
            OPTIMIZATION INTELLIGENCE
          </span>
        </div>

        <h1 className="mt-6 font-display text-4xl font-semibold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-6xl">
          Your AI costs.
          <br />
          <span className="text-primary">Reimagined.</span>
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted">
          {loading
            ? "Retrieving your optimization analysis, financial insights and model recommendations."
            : "Discover your AI spending, compare compatible models and explore opportunities to optimize your infrastructure."}
        </p>

        <div className="mt-7 flex flex-wrap gap-4">
          <span className="flex items-center gap-2 text-xs text-muted">
            <ShieldCheck size={15} className="text-primary" />
            Transparent calculations
          </span>

          <span className="flex items-center gap-2 text-xs text-muted">
            <CheckCircle2 size={15} className="text-primary" />
            No account required
          </span>
        </div>
      </div>

      <AnalyticsProcessor loading={loading} />
    </div>

    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-6 py-4 sm:px-10">
      <span className="flex items-center gap-2 text-[10px] text-muted">
        <Activity size={15} className="text-primary" />
        TokenWise Analytics Workspace
      </span>

      <span className="font-mono text-[9px] tracking-widest text-muted">
        COST INTELLIGENCE / RESULTS
      </span>
    </div>
  </div>
);

/* ====================================================== */
/* LOADING SKELETON                                       */
/* ====================================================== */

const SkeletonBlock = ({ className = "" }: { className?: string }) => (
  <div
    aria-hidden="true"
    className={`rounded-xl bg-foreground/5 ${className}`}
  />
);

const ResultsLoading = () => (
  <div aria-busy="true" className="space-y-8">
    <ResultsBreadcrumb />

    <ResultsFallbackHero loading />

    <p role="status" className="flex items-center gap-3 text-sm text-muted">
      <LoaderCircle
        size={18}
        className="text-primary motion-safe:animate-spin"
      />
      Loading your optimization report...
    </p>

    {/* Financial metric skeletons */}

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          aria-hidden="true"
          className="space-y-5 rounded-[24px] border border-border bg-surface/40 p-6 motion-safe:animate-pulse"
        >
          <SkeletonBlock className="size-12" />

          <SkeletonBlock className="h-3 w-28" />

          <SkeletonBlock className="h-9 w-36 max-w-full" />

          <SkeletonBlock className="h-3 w-24" />

          <SkeletonBlock className="h-2 w-full" />
        </div>
      ))}
    </div>

    {/* Chart skeletons */}

    <div className="grid gap-6 lg:grid-cols-2">
      {[0, 1].map((index) => (
        <div
          key={index}
          aria-hidden="true"
          className="rounded-[26px] border border-border bg-surface/40 p-6 motion-safe:animate-pulse"
        >
          <SkeletonBlock className="h-5 w-40" />

          <SkeletonBlock className="mt-3 h-3 w-56 max-w-full" />

          <div className="mt-8 flex h-56 items-end gap-5">
            {[70, 45, 85, 55, 65, 35].map((height, barIndex) => (
              <SkeletonBlock
                key={barIndex}
                className="flex-1"
                style-placeholder=""
              />
            ))}
          </div>

          <SkeletonBlock className="mt-6 h-3 w-full" />
        </div>
      ))}
    </div>

    {/* Workload skeleton */}

    <div
      aria-hidden="true"
      className="space-y-6 rounded-[26px] border border-border bg-surface/40 p-6 motion-safe:animate-pulse"
    >
      <SkeletonBlock className="h-6 w-48" />

      <SkeletonBlock className="h-3 w-64 max-w-full" />

      <div className="grid gap-4 sm:grid-cols-2">
        <SkeletonBlock className="h-32" />

        <SkeletonBlock className="h-32" />
      </div>

      <SkeletonBlock className="h-3 w-full" />

      <SkeletonBlock className="h-3 w-3/4" />
    </div>
  </div>
);

/* ====================================================== */
/* ERROR STATE                                            */
/* ====================================================== */

const ResultsError = ({
  title,
  message,
  reportId,
  onRetry,
}: {
  title: string;
  message: string;
  reportId?: string;
  onRetry?: () => void;
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="space-y-8">
      <ResultsBreadcrumb />

      <ResultsFallbackHero />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative isolate overflow-hidden rounded-[28px] border border-border bg-surface/40 p-8 text-center sm:p-12"
      >
        <div className="absolute top-0 left-1/2 -z-10 size-64 -translate-x-1/2 rounded-full bg-red-400/[0.025] blur-[100px]" />

        <div className="relative mx-auto size-20">
          <div className="absolute inset-0 translate-y-2 rounded-[24px] border border-border bg-background" />

          <div className="absolute inset-0 flex items-center justify-center rounded-[24px] border border-red-400/15 bg-surface">
            <AlertCircle size={36} strokeWidth={1.5} className="text-red-400" />
          </div>
        </div>

        <h2 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">
          {title}
        </h2>

        <p
          role="alert"
          className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted"
        >
          {message}
        </p>

        {reportId && (
          <p className="mx-auto mt-5 max-w-sm break-all rounded-xl border border-border bg-background/60 px-4 py-3 font-mono text-[10px] text-muted">
            REPORT ID: {reportId}
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              <RefreshCw size={17} />
              Try Again
            </button>
          )}

          <Link
            to="/optimizer"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border bg-background/60 px-5 text-sm transition-colors hover:border-primary/25 hover:text-primary"
          >
            <ArrowLeft size={17} />
            Back to Optimizer
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* BACKEND UNAVAILABLE                                    */
/* ====================================================== */

const ReportUnavailable = ({ reportId }: { reportId?: string }) => (
  <div className="space-y-8">
    <ResultsBreadcrumb />

    <ResultsFallbackHero />

    <div className="rounded-[28px] border border-border bg-surface/40 p-8 text-center sm:p-12">
      <div className="relative mx-auto size-20">
        <div className="absolute inset-0 translate-y-2 rounded-[24px] border border-primary/10 bg-background" />

        <div className="absolute inset-0 flex items-center justify-center rounded-[24px] border border-primary/15 bg-primary/5">
          <FileQuestion size={36} strokeWidth={1.5} className="text-primary" />
        </div>
      </div>

      <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-amber-400/15 bg-amber-400/5 px-3 py-1.5">
        <span className="size-1.5 rounded-full bg-amber-300" />

        <span className="font-mono text-[9px] tracking-widest text-amber-300">
          ANALYSIS SERVICE OFFLINE
        </span>
      </div>

      <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight">
        Your insights await.
      </h2>

      <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-muted">
        The optimization service is not currently connected. Configure your
        workloads while the analysis service becomes available.
      </p>

      {reportId && (
        <p className="mt-5 break-all font-mono text-[10px] text-muted">
          REPORT ID: {reportId}
        </p>
      )}

      <Link
        to="/optimizer"
        className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-6 text-sm font-semibold text-background shadow-[0_4px_0_#77951A] transition-transform hover:-translate-y-0.5"
      >
        Configure Workloads
        <ArrowRight size={17} />
      </Link>
    </div>
  </div>
);

/* ====================================================== */
/* REPORT WARNINGS                                        */
/* ====================================================== */

const ReportWarnings = ({ report }: { report: OptimizationReport }) => {
  if (!report.warnings.length) return null;

  return (
    <section
      aria-labelledby="report-warnings-heading"
      className="rounded-[24px] border border-amber-400/15 bg-amber-400/[0.025] p-5 sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/15 bg-amber-400/5">
          <AlertCircle size={22} className="text-amber-300" />
        </div>

        <div>
          <h2
            id="report-warnings-heading"
            className="font-display text-lg font-semibold"
          >
            Important Analysis Notes
          </h2>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Review the following assumptions and limitations before making
            infrastructure changes.
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {report.warnings.map((warning, index) => (
          <div
            key={`${warning.code}-${warning.workloadId ?? "global"}-${index}`}
            className="flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4"
          >
            {warning.severity === "warning" ? (
              <AlertCircle
                size={16}
                className="mt-0.5 shrink-0 text-amber-300"
              />
            ) : (
              <Info size={16} className="mt-0.5 shrink-0 text-primary" />
            )}

            <p className="text-xs leading-relaxed text-muted">
              {warning.message}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

/* ====================================================== */
/* METERLINE PROMOTION                                    */
/* ====================================================== */

const MeterlinePromotion = () => (
  <section className="relative isolate overflow-hidden rounded-[28px] border border-primary/20 bg-linear-to-br from-primary/[0.07] via-surface to-background p-6 sm:p-8 lg:p-10">
    <div className="absolute -top-24 -right-24 -z-10 size-80 rounded-full bg-primary/10 blur-[100px]" />

    <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
          <Zap size={14} className="text-primary" />

          <span className="font-mono text-[9px] tracking-widest text-primary">
            ADVANCED COST MANAGEMENT
          </span>
        </div>

        <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Take your AI spending
          <br />
          <span className="text-primary">to the next level.</span>
        </h2>

        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">
          Your AI spending may benefit from ongoing cost monitoring. Explore
          Meterline for more advanced infrastructure cost management.
        </p>

        <a
          href="https://meterline.com"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-6 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
        >
          Explore Meterline
          <ArrowUpRight size={17} />
        </a>
      </div>

      {/* Metallic 3D emblem */}

      <div
        aria-hidden="true"
        className="relative mx-auto flex size-48 items-center justify-center"
        style={{ perspective: 1000 }}
      >
        <div className="absolute size-44 rounded-full border border-dashed border-primary/15" />

        <div className="absolute size-36 rounded-full border border-primary/10" />

        <div
          className="relative size-28"
          style={{
            rotate: "-15deg",
            transformStyle: "preserve-3d",
          }}
        >
          <div className="absolute inset-0 translate-y-3 rounded-[28px] border border-primary/10 bg-background" />

          <div className="absolute inset-0 translate-y-1.5 rounded-[28px] border border-primary/15 bg-surface" />

          <div className="absolute inset-0 flex items-center justify-center rounded-[28px] border border-primary/30 bg-linear-to-br from-primary/15 to-background shadow-[0_0_40px_#C2F52720]">
            <CircleDollarSign
              size={52}
              strokeWidth={1.3}
              className="text-primary"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
);

/* ====================================================== */
/* TRANSPARENCY PANEL                                     */
/* ====================================================== */

const TransparencyPanel = ({ report }: { report: OptimizationReport }) => {
  const verifiedDate = new Date(report.assumptions.pricingVerifiedAt);

  const formattedDate = Number.isNaN(verifiedDate.getTime())
    ? "Unavailable"
    : verifiedDate.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

  const metadata = [
    {
      label: "Calculation Engine",
      value: report.assumptions.calculationEngineVersion,
    },
    {
      label: "Pricing Catalog",
      value: report.assumptions.pricingCatalogVersion,
    },
    {
      label: "Pricing Snapshot",
      value: formattedDate,
    },
    {
      label: "Projection Period",
      value: `${report.assumptions.annualProjectionMonths} Months`,
    },
  ];

  return (
    <section className="rounded-[26px] border border-border bg-surface/40 p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-5">
        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5">
            <ShieldCheck size={24} className="text-primary" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Built on transparency.
            </h2>

            <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted">
              Understand the pricing sources, assumptions and calculation
              methods behind your optimization results.
            </p>
          </div>
        </div>

        <Link
          to="/methodology"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-4 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          View Methodology
          <ArrowUpRight size={15} />
        </Link>
      </div>

      {/* Report metadata */}

      <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metadata.map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-xl border border-border bg-background/50 p-4"
          >
            <p className="text-[10px] text-muted">{item.label}</p>

            <p className="mt-2 break-words font-mono text-xs font-medium text-foreground">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Calculation assumptions */}

      {report.assumptions.assumptions.length > 0 && (
        <details className="mt-6 rounded-xl border border-border bg-background/40 p-4">
          <summary className="cursor-pointer text-xs font-medium">
            View calculation assumptions
          </summary>

          <ul className="mt-4 space-y-3">
            {report.assumptions.assumptions.map((assumption, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-xs leading-relaxed text-muted"
              >
                <Info size={14} className="mt-0.5 shrink-0 text-primary" />

                {assumption}
              </li>
            ))}
          </ul>
        </details>
      )}

      {/* Pricing sources */}

      {report.pricingSources.length > 0 && (
        <details className="mt-3 rounded-xl border border-border bg-background/40 p-4">
          <summary className="cursor-pointer text-xs font-medium">
            View pricing sources
          </summary>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {report.pricingSources.map((source) => (
              <a
                key={`${source.provider}-${source.url}`}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-12 items-center justify-between gap-3 rounded-lg border border-border bg-surface/50 px-4 text-xs transition-colors hover:border-primary/20 hover:text-primary"
              >
                {source.providerName}

                <ArrowUpRight size={15} className="shrink-0 text-primary" />
              </a>
            ))}
          </div>
        </details>
      )}

      <div className="mt-6 flex items-start gap-3 border-t border-border pt-5">
        <Info size={16} className="mt-0.5 shrink-0 text-primary" />

        <p className="text-[11px] leading-relaxed text-muted">
          All financial results are estimates based on configured usage, pricing
          snapshots and documented assumptions. Actual provider charges and
          savings may vary.
        </p>
      </div>
    </section>
  );
};

/* ====================================================== */
/* RESULTS BRANDING                                       */
/* ====================================================== */

const ResultsBranding = () => (
  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
    <div className="flex items-center gap-3">
      <div className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5">
        <Layers3 size={20} className="text-primary" />
      </div>

      <div>
        <p className="font-display text-sm font-semibold">
          Token
          <span className="text-primary">Wise</span>
        </p>

        <p className="mt-1 text-[10px] text-muted">Spend Less. Build More.</p>
      </div>
    </div>

    <div className="flex flex-wrap items-center gap-5">
      <Link
        to="/privacy"
        className="flex items-center gap-2 text-[10px] text-muted transition-colors hover:text-primary"
      >
        <LockKeyhole size={13} />
        Privacy
      </Link>

      <Link
        to="/methodology"
        className="flex items-center gap-2 text-[10px] text-muted transition-colors hover:text-primary"
      >
        <ShieldCheck size={14} />
        Methodology
      </Link>

      <span className="font-mono text-[9px] tracking-widest text-muted">
        TOKENWISE / ANALYTICS
      </span>
    </div>
  </div>
);

/* ====================================================== */
/* COMPLETE RESULTS DASHBOARD                             */
/* ====================================================== */

interface ResultsDashboardProps {
  report: OptimizationReport;
  results: ResultsController;
}

const ResultsDashboard = ({ report, results }: ResultsDashboardProps) => {
  const reduceMotion = useReducedMotion();

  const handleShareNavigation = () => {
    const section = document.getElementById("share-report");

    section?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <div className="min-w-0 space-y-10 sm:space-y-12">
      {/* STEP 30 — Results Hero */}

      <ResultsHero
        report={report}
        onShare={handleShareNavigation}
        isSharing={results.isSharing}
      />

      {/* STEP 31 — Financial Overview */}

      <SavingsOverview summary={report.summary} />

      {/* Analysis warnings */}

      <ReportWarnings report={report} />

      {/* STEP 32 — Interactive Charts */}

      <CostComparisonChart report={report} />

      {/* STEP 33 — Workload Breakdown */}

      <WorkloadBreakdown report={report} />

      {/* STEP 34 — Model Alternatives */}

      <ModelAlternatives report={report} />

      {/* STEP 35 — Optimization Recommendations */}

      <OptimizationRecommendations report={report} />

      {/* Conditional Meterline Promotion */}

      {report.messaging.showMeterlinePromotion && <MeterlinePromotion />}

      {/* STEP 36 — Lead Capture */}

      {results.showLeadCapture && (
        <LeadCapture
          key={`lead-${report.id}`}
          report={report}
          onSubmit={results.submitLead}
          disabled={!results.isEnabled}
        />
      )}

      {/* STEP 37 — Public Report Sharing */}

      <ShareReport
        key={`share-${report.id}`}
        report={report}
        onShare={results.shareReport}
        disabled={!results.isEnabled}
      />

      {/* Calculation Transparency */}

      <TransparencyPanel report={report} />

      {/* Final action */}

      <div className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] border border-border bg-surface/40 p-6 sm:p-8">
        <div>
          <h3 className="font-display text-xl font-semibold">
            Ready to optimize more?
          </h3>

          <p className="mt-2 text-xs leading-relaxed text-muted">
            Explore another workload or refine your existing configuration.
          </p>
        </div>

        <Link
          to="/optimizer"
          className="inline-flex min-h-12 items-center gap-3 rounded-xl bg-primary px-6 text-sm font-semibold text-background shadow-[0_4px_0_#77951A] transition-transform hover:-translate-y-0.5"
        >
          Optimize More
          <ArrowRight size={17} />
        </Link>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN RESULTS PAGE                                      */
/* ====================================================== */

const Results = () => {
  const { id } = useParams<{ id: string }>();

  const reduceMotion = useReducedMotion();

  /* STEP 38 — Results Management Hook */

  const results = useOptimizationResults(id, {
    enabled: ANALYSIS_AVAILABLE,
  });

  const { state } = results;

  /* Dynamic document title */

  useEffect(() => {
    const previousTitle = document.title;

    document.title = "Optimization Results | TokenWise";

    return () => {
      document.title = previousTitle;
    };
  }, []);

  /* ==================================================== */
  /* CONDITIONAL PAGE CONTENT                             */
  /* ==================================================== */

  const renderContent = () => {
    if (!id?.trim()) {
      return (
        <ResultsError
          title="Report identifier missing"
          message="A valid optimization report identifier is required to display your results."
        />
      );
    }

    if (!ANALYSIS_AVAILABLE) {
      return <ReportUnavailable reportId={id} />;
    }

    switch (state.status) {
      case "idle":
      case "loading":
        return <ResultsLoading />;

      case "error":
        return (
          <ResultsError
            title={
              state.error.code === "REPORT_NOT_FOUND"
                ? "Report not found"
                : state.error.code === "ACCESS_DENIED"
                  ? "Report access unavailable"
                  : "Unable to load your report"
            }
            message={state.error.message}
            reportId={id}
            onRetry={
              results.canRetry
                ? () => {
                    void results.retry();
                  }
                : undefined
            }
          />
        );

      case "success":
        return (
          <ResultsDashboard
            key={state.report.id}
            report={state.report}
            results={results}
          />
        );

      default:
        return (
          <ResultsError
            title="Unexpected report state"
            message="Return to the optimizer and try generating your report again."
            reportId={id}
          />
        );
    }
  };

  /* ==================================================== */
  /* PAGE RENDER                                          */
  /* ==================================================== */

  return (
    <section className="relative isolate min-h-screen overflow-hidden">
      <ResultsBackground />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.5,
          ease,
        }}
        className="mx-auto max-w-[1440px] space-y-10 px-4 pt-28 pb-24 sm:px-6 lg:px-10 lg:pt-32"
      >
        {renderContent()}

        <ResultsBranding />
      </motion.div>
    </section>
  );
};

export default Results;
