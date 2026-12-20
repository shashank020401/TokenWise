import { Badge, Button, Card, EmptyState, Skeleton, Tooltip } from "../components/ui";
import { useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  FlaskConical,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";

import ResultsHero from "../components/results/ResultsHero";
import SavingsOverview from "../components/results/SavingsOverview";
import CostComparisonChart from "../components/results/CostComparisonChart";
import WorkloadBreakdown from "../components/results/WorkloadBreakdown";
import ModelAlternatives from "../components/results/ModelAlternatives";
import OptimizationRecommendations from "../components/results/OptimizationRecommendations";
import LeadCapture from "../components/results/LeadCapture";
import ShareReport from "../components/results/ShareReport";

import useOptimizationResults from "../hooks/useOptimizationResults";
import type { OptimizationReport } from "../types/results";
import { demoReport } from "../data/demoReport";

const ANALYSIS_AVAILABLE = import.meta.env.VITE_ANALYSIS_ENABLED === "true";
const DEMO_AVAILABLE = import.meta.env.DEV;
const isReportId = (id: string | undefined): boolean => Boolean(id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id));

const panel = "rounded-3xl border border-white/10 bg-[#10120e]/90 p-6 sm:p-8";
const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#C2F527] px-5 py-3 text-sm font-semibold text-[#10120e] transition hover:bg-[#d2ff55] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-[#C2F527]/50 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";

function ResultsSkeleton() {
  const reducedMotion = useReducedMotion();
  return (
    <div role="status" aria-label="Loading optimization results" className="space-y-6">
      <div className={panel}>
        <div className="flex items-center gap-3 text-sm text-[#C2F527]">
          <LoaderCircle className={reducedMotion ? "size-4" : "size-4 animate-spin"} />
          Loading your optimization report…
        </div>
        <div className="mt-6 space-y-4">
          <div className="h-8 w-2/3 rounded-lg bg-white/10" />
          <Skeleton shape="text" className="max-w-[50%]" />
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <Skeleton key={item} />
            ))}
          </div>
        </div>
      </div>
      <div className={panel}>
        <div className="h-5 w-40 rounded bg-white/10" />
        <div className="mt-8 flex h-56 items-end justify-around gap-5" aria-hidden="true">
          {[88, 40, 74, 32, 55, 23, 36, 15].map((height, index) => (
            <div key={index} style={{ height: `${height}%` }} className="w-full max-w-16 rounded-t-lg bg-white/10" />
          ))}
        </div>
      </div>
    </div>
  );
}

type StatusPanelProps = {
  title: string;
  description: string;
  error?: boolean;
  onRetry?: () => void;
};

function StatusPanel({ title, description, error, onRetry }: StatusPanelProps) {
  return (
    <EmptyState
      className="mx-auto max-w-2xl"
      role={error ? "alert" : undefined}
      title={title}
      heading="h1"
      description={description}
      icon={error ? <AlertCircle /> : <ShieldCheck />}
      action={<>
        {onRetry && <Button onClick={onRetry} leftIcon={<RefreshCw size={16} />}>Retry</Button>}
        {DEMO_AVAILABLE && <Link to="/results/demo" className={primaryButton}><FlaskConical size={16} /> View demo results <ArrowUpRight size={16} /></Link>}
        <Link to="/optimizer" className={secondaryButton}><ArrowLeft size={16} /> Back to optimizer</Link>
      </>}
    />
  );
}

function ReportNotes({ report, isDemo }: { report: OptimizationReport; isDemo: boolean }) {
  return (
    <Card padding="lg">
      <h2 className="font-display text-xl font-semibold text-white">Report assumptions <Tooltip label="About assumptions" content="Changes to token volume or model pricing can change estimated savings." /></h2>
      <p className="mt-2 text-sm text-zinc-400">
        {isDemo ? "Illustrative data — no live pricing or quality verification." : "Estimates depend on workload, pricing and model-quality assumptions."}
      </p>
      <ul className="mt-5 space-y-2 text-sm leading-6 text-zinc-300">
        {report.assumptions.assumptions.map((assumption, index) => (
          <li key={index} className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C2F527]" />{assumption}</li>
        ))}
      </ul>
      {report.warnings.length > 0 && (
        <div className="mt-6 space-y-3">
          {report.warnings.map((warning, index) => (
            <div key={index} className="flex gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-100">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-amber-300" />
              <span>{warning.message}</span>
            </div>
          ))}
        </div>
      )}
      {!isDemo && report.pricingSources.length > 0 && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <h3 className="text-sm font-medium text-white">Pricing sources</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {report.pricingSources.map((source, index) => (
              <li key={index}>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
                  {source.providerName} <ArrowUpRight size={14} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

export default function Results() {
  const { id } = useParams<{ id: string }>();
  const reducedMotion = useReducedMotion();
  const isDemo = DEMO_AVAILABLE && id === "demo";

  // Hooks must run unconditionally. Disable fetching for the local fixture.
  const {
    state,
    isSharing,
    shareReport,
    clearSharedReport,
    submitLead,
    canRetry,
    retry,
    showLeadCapture,
  } = useOptimizationResults(id, {
    enabled: ANALYSIS_AVAILABLE && isReportId(id) && !isDemo,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [id]);

  const report = isDemo ? demoReport : state.status === "success" ? state.report : null;

  const scrollToShare = () => {
    document.getElementById("share-report")?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
      block: "start",
    });
  };

  let content;
  if (id === "demo" && !DEMO_AVAILABLE) {
    content = <StatusPanel title="Demo is available locally" description="Sample reports are enabled only in the development environment." />;
  } else if (!isDemo && !isReportId(id)) {
    content = <StatusPanel error title="Report not found" description="Return to the optimizer to create a report." />;
  } else if (!isDemo && !ANALYSIS_AVAILABLE) {
    content = <StatusPanel title="Analysis engine is offline" description={DEMO_AVAILABLE ? "You can preview the dashboard with sample data." : "Analysis is currently unavailable. Please try again later."} />;
  } else if (!isDemo && state.status === "error") {
    content = (
      <StatusPanel
        error
        title={["UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "ACCESS_DENIED", "REPORT_NOT_FOUND"].includes(state.error.code) ? "Private report unavailable" : "Unable to load report"}
        description={["UNAUTHORIZED", "FORBIDDEN", "NOT_FOUND", "ACCESS_DENIED", "REPORT_NOT_FOUND"].includes(state.error.code)
          ? "This report may be expired, missing or associated with another browser session. Return to the optimizer to create a new report."
          : state.error.message}
        onRetry={canRetry ? () => { void retry(); } : undefined}
      />
    );
  } else if (!report) {
    content = <ResultsSkeleton />;
  } else {
    content = (
      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.45 }}
        className="space-y-6 sm:space-y-8"
      >
        {isDemo && (
          <div role="status" className="flex flex-col gap-3 rounded-2xl border border-[#C2F527]/25 bg-[#C2F527]/5 px-5 py-4 sm:flex-row sm:items-center">
            <FlaskConical className="size-5 shrink-0 text-[#C2F527]" />
            <div>
              <Badge variant="primary">Demo mode · Sample report</Badge>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">Synthetic pricing and workloads. No API request is made. Sharing and lead submission are disabled.</p>
            </div>
            <Link className={secondaryButton} to="/report/demo">Preview public report <ArrowUpRight size={16} /></Link>
          </div>
        )}

        {!isDemo && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-xs">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck size={17} />
              <span className="font-medium">Private backend-generated report</span>
            </div>
            <span className="text-muted">
              Generated {new Date(report.createdAt).toLocaleString()} · Pricing snapshot {report.assumptions.pricingVerifiedAt.slice(0, 10)} · Catalog {report.assumptions.pricingCatalogVersion}
            </span>
          </div>
        )}
        <ResultsHero report={report} onShare={isDemo ? undefined : scrollToShare} isSharing={!isDemo && isSharing} />
        <SavingsOverview summary={report.summary} />
        <CostComparisonChart report={report} />
        <WorkloadBreakdown report={report} />
        <ModelAlternatives report={report} />
        <OptimizationRecommendations report={report} />
        <ReportNotes report={report} isDemo={isDemo} />

        {(isDemo ? report.messaging.showLeadCapture : showLeadCapture) && (
          <LeadCapture key={report.id} report={report} disabled={isDemo} onSubmit={isDemo ? undefined : submitLead} />
        )}

        <div id="share-report" className="scroll-mt-28">
          <ShareReport key={report.id} report={report} disabled={isDemo} onShare={isDemo ? undefined : shareReport} onRevoked={clearSharedReport} />
        </div>

        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-white/10 bg-[#C2F527]/5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">Optimize another workload</h2>
            <p className="mt-1 text-sm text-zinc-400">Compare different workload configurations and strategies.</p>
          </div>
          <Link to="/optimizer" className={primaryButton}>Back to optimizer <ArrowUpRight size={16} /></Link>
        </div>
      </motion.div>
    );
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#080a07] px-4 pb-20 pt-6 sm:pt-8 text-white sm:px-6 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[650px] bg-[radial-gradient(ellipse_at_top,rgba(194,245,39,0.09),transparent_65%)]" />
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <Link to="/optimizer" className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-[#C2F527]"><ArrowLeft size={16} /> Optimizer</Link>
          <span className="font-mono text-xs text-zinc-500">TokenWise / Results</span>
        </div>
        {content}
      </div>
    </div>
  );
}

