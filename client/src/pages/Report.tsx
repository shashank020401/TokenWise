import { Button, EmptyState } from "../components/ui";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  AlertCircle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Cpu,
  Globe2,
  Layers3,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import SavingsOverview from "../components/results/SavingsOverview";
import { getPublicReport } from "../services/optimizerService";
import { demoReport } from "../data/demoReport.ts";
import type { PublicOptimizationReport } from "../types/results";

const PRIMARY = "#C2F527";
const ANALYSIS_AVAILABLE = import.meta.env.VITE_ANALYSIS_ENABLED === "true";
const card = "rounded-3xl border border-white/10 bg-[#11130f]/90";
const button = "inline-flex items-center justify-center gap-2 rounded-full bg-[#C2F527] px-5 py-3 text-sm font-semibold text-[#10120e] transition hover:bg-[#d5ff63] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const outline = "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-[#C2F527]/60 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";

type PublicWorkload = PublicOptimizationReport["workloads"][number];
type LoadState =
  | { status: "loading"; requestId: string }
  | { status: "success"; requestId: string; report: PublicOptimizationReport }
  | { status: "error"; requestId: string };

const usd = (amount: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 2 }).format(amount);
const number = (amount: number) => new Intl.NumberFormat("en-US").format(amount);
const compact = (amount: number) => new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(amount);
const readable = (value: string) => value.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

// Development-only projection of explicitly synthetic fields.
// Production reports must come from the server's public endpoint.
const demoPublicReport: PublicOptimizationReport = {
  publicId: "demo",
  version: demoReport.version,
  currency: demoReport.currency,
  createdAt: demoReport.createdAt,
  summary: demoReport.summary,
  metrics: demoReport.metrics,
  strategySavings: demoReport.strategySavings,
  assumptions: demoReport.assumptions,
  pricingSources: [],
  workloads: demoReport.workloads.map((item, index) => ({
    id: item.id,
    label: `Workload ${index + 1}`,
    taskType: item.workload.taskType,
    qualityTier: item.workload.qualityTier,
    currentModel: item.currentModel,
    recommendedModel: item.recommendedModel,
    usage: item.usage,
    savings: item.savings,
    strategies: item.strategies,
    alternatives: item.alternatives,
  })),
};

function PublicStatus({
  title, description, loading = false, retry,
}: {
  title: string;
  description: string;
  loading?: boolean;
  retry?: () => void;
}) {
  return (
    <EmptyState
      heading="h1"
      role={loading ? "status" : "alert"}
      className="mx-auto max-w-xl"
      title={title}
      description={description}
      icon={loading ? <RefreshCw className="motion-safe:animate-spin" /> : <AlertCircle />}
      action={!loading && (
        <>
          {retry && <Button variant="secondary" onClick={retry} leftIcon={<RefreshCw size={16} />}>Retry</Button>}
          {import.meta.env.DEV && <Link to="/report/demo" className={outline}>Preview public report</Link>}
          <Link to="/optimizer" className={button}>Open optimizer <ArrowRight size={16} /></Link>
        </>
      )}
    />
  );
}

function CopyLink({ isDemo }: { isDemo: boolean }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    if (isDemo) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setStatus("copied");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    if (status === "idle") return;
    const timer = window.setTimeout(() => setStatus("idle"), 3500);
    return () => window.clearTimeout(timer);
  }, [status]);

  return (
    <div>
      <Button variant="secondary" disabled={isDemo} onClick={() => void copy()}>
        {status === "copied" ? <Check size={16} /> : <Copy size={16} />}
        {status === "copied" ? "Copied" : "Copy report link"}
      </Button>
      <span role="status" className="mt-2 block text-xs text-zinc-400">
        {status === "error" ? "Copy the URL from your address bar." : isDemo ? "Local preview only" : ""}
      </span>
    </div>
  );
}

function ReportHero({ report, isDemo }: { report: PublicOptimizationReport; isDemo: boolean }) {
  const reduce = useReducedMotion();
  const pct = Math.max(0, Math.min(100, report.summary.savingsPercentage));
  return (
    <section className={`${card} relative isolate overflow-hidden p-6 sm:p-10 lg:p-12`}>
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 size-[400px] rounded-full bg-[#C2F527]/10 blur-[110px]" />
      <div className="grid items-center gap-12 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <div className="flex items-center gap-2 text-sm font-medium text-[#C2F527]"><Globe2 size={17} /> {isDemo ? "Public report preview" : "Shared optimization report"}</div>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
            Your AI spend,<br /><span className="text-[#C2F527]">optimized.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-zinc-400">A read-only overview of estimated token costs, model alternatives and optimization opportunities.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/optimizer" className={button}>Run your own analysis <ArrowUpRight size={16} /></Link>
            <CopyLink isDemo={isDemo} />
          </div>
          <p className="mt-5 flex items-center gap-2 text-xs text-zinc-400">
            <LockKeyhole size={14} className="text-[#C2F527]" /> Workload labels are anonymized in shared reports.
          </p>
        </div>
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={reduce ? undefined : { rotateX: 5, rotateY: -5, y: -5 }}
          style={{ transformStyle: "preserve-3d" }}
          className="relative mx-auto grid aspect-square w-full max-w-[310px] place-items-center rounded-[36px] border border-[#C2F527]/20 bg-[#080a07] shadow-[0_24px_90px_rgba(0,0,0,0.5)]"
        >
          <div aria-hidden="true" className="absolute inset-5 rounded-[28px] border border-white/5" />
          <div className="relative grid size-56 place-items-center sm:size-60">
            <div aria-hidden="true" className="absolute inset-0 rounded-full" style={{ background: `conic-gradient(${PRIMARY} ${pct}%, #262b20 0)`, mask: "radial-gradient(farthest-side, transparent calc(100% - 10px), #000 0)" }} />
            <div aria-hidden="true" className="absolute inset-4 rounded-full border border-dashed border-white/15" />
            <div className="text-center">
              <ArrowDownRight className="mx-auto mb-2 size-7 text-[#C2F527]" />
              <p className="font-display text-5xl font-semibold text-[#C2F527]">{number(report.summary.savingsPercentage)}%</p>
              <p className="mt-2 text-xs text-zinc-400">Estimated cost reduction</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Comparison({ report }: { report: PublicOptimizationReport }) {
  const reduce = useReducedMotion();
  const { summary, metrics } = report;
  const max = Math.max(summary.currentMonthlyCost, summary.optimizedMonthlyCost, 1);
  return (
    <section className={`${card} p-6 sm:p-8`}>
      <h2 className="font-display text-2xl font-semibold">Monthly cost comparison</h2>
      <div className="mt-6 space-y-6">
        {[
          { name: "Current spending", value: summary.currentMonthlyCost, color: "#72776d" },
          { name: "Optimized spending", value: summary.optimizedMonthlyCost, color: PRIMARY },
        ].map((row) => (
          <div key={row.name}>
            <div className="mb-3 flex justify-between gap-3 text-sm"><span className="text-zinc-300">{row.name}</span><span className="font-mono font-medium">{usd(row.value)}</span></div>
            <div className="h-4 overflow-hidden rounded-full bg-white/5">
              <motion.div initial={reduce ? false : { width: 0 }} animate={{ width: `${Math.max(0, row.value / max * 100)}%` }} transition={{ duration: reduce ? 0 : 0.8 }} style={{ backgroundColor: row.color }} className="h-full rounded-full" />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Layers3, name: "Workloads", value: number(metrics.totalWorkloads) },
          { icon: Activity, name: "Monthly requests", value: compact(metrics.monthlyRequests) },
          { icon: Cpu, name: "Monthly tokens", value: compact(metrics.monthlyTotalTokens) },
          { icon: Zap, name: "Applied strategies", value: number(metrics.appliedStrategies) },
        ].map(({ icon: Icon, name, value }) => (
          <div key={name} className="rounded-2xl border border-white/10 bg-black/15 p-4">
            <Icon size={18} className="text-[#C2F527]" />
            <p className="mt-3 font-display text-xl font-semibold">{value}</p>
            <p className="mt-1 text-xs text-zinc-400">{name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function WorkloadCard({ item }: { item: PublicWorkload }) {
  const reduce = useReducedMotion();
  const compatible = item.alternatives.filter((entry) => entry.compatible);
  return (
    <motion.details whileHover={reduce ? undefined : { y: -2 }} className={`${card} group overflow-hidden`}>
      <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-4 p-5 focus-visible:outline-2 focus-visible:outline-[#C2F527] [&::-webkit-details-marker]:hidden sm:p-6">
        <div className="min-w-0 flex items-center gap-3">
          <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-[#C2F527]/10 text-[#C2F527]"><Cpu size={21} /></div>
          <div className="min-w-0">
            <h3 className="truncate font-semibold">{item.label}</h3>
            <p className="mt-1 text-xs text-zinc-400">{readable(item.taskType)} · {number(item.usage.monthlyRequests)} requests/mo</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="font-mono text-lg font-semibold text-[#C2F527]">{usd(item.savings.monthlySavings)}</p>
            <p className="text-xs text-zinc-400">Monthly savings</p>
          </div>
          <ChevronDown className="size-5 text-zinc-400 transition group-open:rotate-180" />
        </div>
      </summary>
      <div className="space-y-5 border-t border-white/10 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { label: "Current model", model: item.currentModel, cost: item.savings.currentMonthlyCost },
            { label: "Recommended model", model: item.recommendedModel, cost: item.savings.optimizedMonthlyCost },
          ].map((entry) => (
            <div key={entry.label} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs text-zinc-400">{entry.label}</p>
              <p className="mt-2 break-words font-semibold">{entry.model?.name ?? "No model change"}</p>
              <p className="mt-1 text-xs text-zinc-400">{entry.model?.provider ?? "—"}</p>
              <p className="mt-3 font-mono text-sm text-[#C2F527]">{usd(entry.cost)}/mo</p>
            </div>
          ))}
        </div>
        <div>
          <h4 className="mb-3 text-sm font-medium">Compatible alternatives</h4>
          {!compatible.length ? <p className="text-sm text-zinc-400">No compatible alternatives listed.</p> : (
            <ul className="divide-y divide-white/10">
              {compatible.map((alt, index) => (
                <li key={`${alt.model.id}-${index}`} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0 break-words text-zinc-300">{alt.model.name}</span>
                  <span className="shrink-0 font-mono text-[#C2F527]">{usd(alt.estimatedMonthlyCost)}/mo</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <p className="text-xs leading-6 text-zinc-400">Quality requirement: {readable(item.qualityTier)}. Validate model quality before switching production traffic.</p>
      </div>
    </motion.details>
  );
}

function Strategies({ report }: { report: PublicOptimizationReport }) {
  return (
    <section className={`${card} p-6 sm:p-8`}>
      <h2 className="font-display text-2xl font-semibold">Optimization strategies</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {report.strategySavings.map((strategy) => (
          <div key={strategy.strategy} className="rounded-2xl border border-white/10 bg-black/20 p-5">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-medium">{readable(strategy.strategy)}</h3>
              <span className={`text-xs ${strategy.applied ? "text-[#C2F527]" : "text-zinc-400"}`}>{strategy.applied ? "Applied" : strategy.enabled ? "Not applied" : "Disabled"}</span>
            </div>
            <p className="mt-4 font-display text-2xl font-semibold text-[#C2F527]">{usd(strategy.monthlySavings)}<span className="ml-1 text-xs font-normal text-zinc-400">/mo</span></p>
            <p className="mt-3 text-sm leading-6 text-zinc-400">{strategy.explanation}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Assumptions({ report, isDemo }: { report: PublicOptimizationReport; isDemo: boolean }) {
  return (
    <section className={`${card} p-6 sm:p-8`}>
      <div className="flex items-center gap-3"><ShieldCheck size={22} className="text-[#C2F527]" /><h2 className="font-display text-xl font-semibold">Assumptions and pricing</h2></div>
      <p className="mt-3 text-sm leading-6 text-zinc-400">{isDemo ? "All values in this preview are synthetic and are not verified prices." : "These estimates reflect the assumptions in this report and do not guarantee future costs or quality."}</p>
      <ul className="mt-5 space-y-3">
        {report.assumptions.assumptions.map((text, index) => <li key={index} className="flex items-start gap-3 text-sm leading-6 text-zinc-300"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C2F527]" />{text}</li>)}
      </ul>
      {!isDemo && report.pricingSources.length > 0 && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <h3 className="text-sm font-medium">Pricing sources</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.pricingSources.filter((source) => /^https:\/\//i.test(source.url)).map((source, index) => <a key={index} href={source.url} target="_blank" rel="noopener noreferrer" className={outline}>{source.providerName}<ArrowUpRight size={14} /></a>)}
          </div>
        </div>
      )}
      <Link to="/methodology" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#C2F527] hover:underline">Read the methodology <ArrowRight size={15} /></Link>
    </section>
  );
}

export default function Report() {
  const { id } = useParams<{ id: string }>();
  const reduce = useReducedMotion();
  const isDemo = import.meta.env.DEV && id === "demo";
  const [state, setState] = useState<LoadState | null>(null);
  const [attempt, setAttempt] = useState(0);
  const requestId = `${id ?? ""}:${attempt}`;

  useEffect(() => {
    if (!id || id === "demo" || !ANALYSIS_AVAILABLE) return;
    const controller = new AbortController();
    let active = true;
    void getPublicReport(id, controller.signal)
      .then((report) => {
        if (active && !controller.signal.aborted) setState({ status: "success", requestId, report });
      })
      .catch(() => {
        if (active && !controller.signal.aborted) setState({ status: "error", requestId });
      });
    return () => { active = false; controller.abort(); };
  }, [id, requestId]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [id]);

  // Public means link-accessible, not intended for search indexing.
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  const current = state?.requestId === requestId ? state : null;
  const report = isDemo ? demoPublicReport : current?.status === "success" ? current.report : null;

  let content;
  if (!id || (id === "demo" && !isDemo)) {
    content = <PublicStatus title="Report unavailable" description="This report link is missing or invalid." />;
  } else if (!isDemo && !ANALYSIS_AVAILABLE) {
    content = <PublicStatus title="Sharing is not connected yet" description="Public reports will be available when the backend is connected." />;
  } else if (!isDemo && current?.status === "error") {
    content = <PublicStatus title="Unable to open report" description="The link may be invalid, expired, revoked, or temporarily unavailable." retry={() => setAttempt((value) => value + 1)} />;
  } else if (!report) {
    content = <PublicStatus loading title="Loading shared report" description="Retrieving the public optimization results." />;
  } else {
    content = (
      <motion.div key={id} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : 0.35 }} className="space-y-6 sm:space-y-8">
        {isDemo && <div role="status" className="flex items-center gap-3 rounded-2xl border border-[#C2F527]/25 bg-[#C2F527]/5 p-4 text-sm text-[#C2F527]"><Sparkles size={18} className="shrink-0" /> Demo preview · Illustrative data only. No API request is made.</div>}
        <ReportHero report={report} isDemo={isDemo} />
        <SavingsOverview summary={report.summary} />
        <Comparison report={report} />
        <section>
          <h2 className="font-display text-2xl font-semibold">Workload breakdown</h2>
          <p className="mb-5 mt-2 text-sm text-zinc-400">Expand a workload to compare models and estimated costs.</p>
          <div className="space-y-3">{report.workloads.map((item) => <WorkloadCard key={item.id} item={item} />)}</div>
        </section>
        <Strategies report={report} />
        <Assumptions report={report} isDemo={isDemo} />
        <section className={`${card} flex flex-col items-start justify-between gap-5 border-[#C2F527]/20 p-6 sm:flex-row sm:items-center sm:p-8`}>
          <div><h2 className="font-display text-xl font-semibold">Spend less. Build more.</h2><p className="mt-2 text-sm text-zinc-400">Calculate your own potential LLM cost savings with TokenWise.</p></div>
          <Link to="/optimizer" className={button}>Start optimizing <ArrowUpRight size={16} /></Link>
        </section>
      </motion.div>
    );
  }

  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#080a07] px-4 pb-20 pt-6 sm:pt-8 text-white sm:px-6 lg:px-8">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(ellipse_at_top,rgba(194,245,39,0.08),transparent_65%)]" />
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-[#C2F527]"><ArrowLeft size={16} /> Home</Link>
          <span className="font-mono text-xs text-zinc-500">TokenWise / Shared report</span>
        </div>
        {content}
      </div>
    </div>
  );
}
