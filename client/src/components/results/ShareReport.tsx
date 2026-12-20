import { useEffect, useId, useRef, useState, type PointerEvent } from "react";

import {
  motion,
  AnimatePresence,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Share2,
  Link2,
  Copy,
  Check,
  ArrowUpRight,
  ShieldCheck,
  LockKeyhole,
  Globe2,
  Layers3,
  Sparkles,
  FileChartColumn,
  LoaderCircle,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Send,
  Eye,
  Zap,
} from "lucide-react";

import { Link } from "react-router-dom";
import { FaLinkedinIn } from "react-icons/fa";

import { shareReportResponseSchema } from "../../schemas/resultsSchema";
import { getShareStatus, revokeReportLink } from "../../services/reportSharingService";

import type {
  OptimizationReport,
  ShareReportRequest,
  ShareReportResponse,
} from "../../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface ShareReportProps {
  report: OptimizationReport;

  onShare?: (payload: ShareReportRequest) => Promise<ShareReportResponse>;

  disabled?: boolean;
  onRevoked?: () => void;
}

type ShareStatus = "idle" | "generating" | "success" | "error";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});

const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background/60 px-4 text-xs font-medium text-muted transition-colors hover:border-primary/25 hover:text-primary";

/* ====================================================== */
/* URL VALIDATION                                         */
/* ====================================================== */

const isSafePublicUrl = (value: string) => {
  try {
    const url = new URL(value);

    return !url.username && !url.password && !url.search && !url.hash &&
      (url.protocol === "https:" || (import.meta.env.DEV && url.protocol === "http:" &&
        ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)));
  } catch {
    return false;
  }
};

/* ====================================================== */
/* X ICON                                                 */
/* ====================================================== */

const XIcon = ({ size = 17 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M18.9 2H22l-6.8 7.8L23.2 22H17l-4.9-7.4L5.6 22H2.4l7.3-8.4L2 2h6.4l4.4 6.7L18.9 2ZM17.8 20h1.7L7.4 3.9H5.6L17.8 20Z" />
  </svg>
);

/* ====================================================== */
/* 3D SHARE PROCESSOR                                     */
/* ====================================================== */

const ShareProcessor = ({ status }: { status: ShareStatus }) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useSpring(0, {
    stiffness: 110,
    damping: 20,
  });

  const rotateY = useSpring(0, {
    stiffness: 110,
    damping: 20,
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    rotateX.set(-30 * ((event.clientY - rect.top) / rect.height - 0.5));

    rotateY.set(30 * ((event.clientX - rect.left) / rect.width - 0.5));
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      style={{ perspective: 1200 }}
      className="relative flex h-[310px] items-center justify-center overflow-hidden sm:h-[360px]"
    >
      {/* Ambient lighting */}

      <div className="absolute size-56 rounded-full bg-primary/10 blur-[100px]" />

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
          <span className="absolute top-0 left-1/2 size-2 rounded-full bg-primary shadow-[0_0_16px_#C2F527]" />
        </motion.div>
      ))}

      {/* Circuit connections */}

      <svg viewBox="0 0 400 340" className="absolute inset-0 h-full w-full">
        {[
          "M200 170 H320 V75 H390",
          "M200 170 H80 V265 H10",
          "M200 170 V30 H100",
          "M200 170 V310 H310",
        ].map((path) => (
          <motion.path
            key={path}
            d={path}
            fill="none"
            stroke="#C2F527"
            strokeWidth="0.8"
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{
              pathLength: 1,
              opacity: 0.18,
            }}
            transition={{
              duration: reduceMotion ? 0 : 2,
            }}
          />
        ))}
      </svg>

      {/* 3D processor */}

      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={{
          duration: 5,
          repeat: 1,
          ease: "easeInOut",
        }}
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className="relative size-40"
      >
        {/* Metallic depth */}

        {[48, 36, 24, 12].map((depth, index) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(-${depth}px)`,
            }}
            className={`absolute inset-0 rotate-45 rounded-[36px] border border-primary/15 ${
              index % 2 === 0 ? "bg-background" : "bg-surface"
            }`}
          />
        ))}

        {/* Main processor plate */}

        <div className="absolute inset-0 rotate-45 rounded-[36px] border border-primary/30 bg-linear-to-br from-primary/15 via-surface to-background shadow-[0_0_60px_#C2F52720]" />

        {/* Inner core */}

        <div className="absolute inset-6 flex items-center justify-center rounded-[24px] border border-primary/25 bg-background shadow-[inset_0_0_30px_#C2F52708,0_0_35px_#C2F52715]">
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={reduceMotion ? false : { scale: 0.8, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
              }}
              exit={{
                opacity: 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
              }}
            >
              {status === "generating" ? (
                <LoaderCircle
                  size={48}
                  strokeWidth={1.4}
                  className={`text-primary ${
                    reduceMotion ? "" : "animate-spin"
                  }`}
                />
              ) : status === "success" ? (
                <CheckCircle2
                  size={48}
                  strokeWidth={1.4}
                  className="text-primary"
                />
              ) : (
                <Share2
                  size={48}
                  strokeWidth={1.4}
                  className="text-primary drop-shadow-[0_0_15px_#C2F52760]"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Floating public link card */}

      <motion.div
        whileHover={reduceMotion ? undefined : { y: -4 }}
        className="absolute top-8 right-2 rounded-xl border border-primary/15 bg-background/95 p-3 shadow-xl sm:right-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <Globe2 size={18} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">DISTRIBUTION</p>

            <p className="mt-1 text-xs font-medium">Public Report</p>
          </div>
        </div>
      </motion.div>

      {/* Floating privacy card */}

      <motion.div
        whileHover={reduceMotion ? undefined : { y: -4 }}
        className="absolute bottom-8 left-2 rounded-xl border border-border bg-background/95 p-3 shadow-xl sm:left-6"
      >
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <ShieldCheck size={18} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">PRIVACY</p>

            <p className="mt-1 text-xs font-medium">Sanitized Insights</p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* SOCIAL REPORT PREVIEW                                  */
/* ====================================================== */

const ReportPreview = ({
  report,
  sharedReport,
}: {
  report: OptimizationReport;
  sharedReport: ShareReportResponse | null;
}) => {
  const [failedImageUrl, setFailedImageUrl] = useState("");

  const annualSavings = report.summary.annualSavings;

  const percentage = report.summary.savingsPercentage;

  const showImage =
    sharedReport &&
    isSafePublicUrl(sharedReport.ogImageUrl) &&
    failedImageUrl !== sharedReport.ogImageUrl;

  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-background">
      {/* Preview toolbar */}

      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <span className="flex items-center gap-2 text-[10px] text-muted">
          <Eye size={14} className="text-primary" />
          Social Preview
        </span>

        <span className="rounded-md border border-primary/10 bg-primary/5 px-2 py-1 font-mono text-[8px] text-primary">
          {showImage ? "OPEN GRAPH IMAGE" : "LAYOUT PREVIEW"}
        </span>
      </div>

      {/* Actual OG image after publishing */}

      {showImage ? (
        <img
          src={sharedReport.ogImageUrl}
          alt="TokenWise public optimization report preview"
          loading="lazy"
          width={1200}
          height={630}
          onError={() => setFailedImageUrl(sharedReport.ogImageUrl)}
          className="aspect-[1200/630] w-full object-contain"
        />
      ) : (
        <div className="relative isolate overflow-hidden bg-linear-to-br from-surface to-background p-5 sm:p-6">
          <div className="absolute -top-20 -right-20 -z-10 size-56 rounded-full bg-primary/10 blur-[80px]" />

          <div className="absolute inset-0 -z-10 bg-[linear-gradient(#ffffff04_1px,transparent_1px),linear-gradient(90deg,#ffffff04_1px,transparent_1px)] [background-size:24px_24px]" />

          {/* Brand */}

          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg border border-primary/20 bg-primary/5 text-primary">
              <Layers3 size={18} />
            </div>

            <span className="font-display text-lg font-semibold">
              Token
              <span className="text-primary">Wise</span>
            </span>
          </div>

          <p className="mt-6 font-mono text-[9px] tracking-widest text-muted">
            AI COST OPTIMIZATION REPORT
          </p>

          <p
            className={`mt-3 break-all font-display text-4xl font-semibold tracking-tight sm:text-5xl ${
              annualSavings < 0
                ? "text-amber-300"
                : annualSavings > 0
                  ? "text-primary"
                  : "text-foreground"
            }`}
          >
            {compactCurrency.format(Math.abs(annualSavings))}
          </p>

          <p className="mt-2 text-xs text-muted">
            {annualSavings < 0
              ? "Estimated annual cost increase"
              : "Estimated annual savings"}
          </p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-background/60 p-3">
              <p className="text-[10px] text-muted">Cost Change</p>

              <p className="mt-2 font-display text-xl font-semibold">
                {report.summary.currentMonthlyCost > 0
                  ? `${Math.abs(percentage).toFixed(1)}%`
                  : "—"}
              </p>

              <p className="mt-1 text-[9px] text-muted">
                {percentage > 0
                  ? "Reduction"
                  : percentage < 0
                    ? "Increase"
                    : "No change"}
              </p>
            </div>

            <div className="rounded-xl border border-border bg-background/60 p-3">
              <p className="text-[10px] text-muted">Workloads</p>

              <p className="mt-2 font-display text-xl font-semibold">
                {String(report.metrics.totalWorkloads).padStart(2, "0")}
              </p>

              <p className="mt-1 text-[9px] text-muted">Analyzed</p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
            <span className="text-[10px] text-muted">
              Spend Less. Build More.
            </span>

            <Zap size={15} className="text-primary" />
          </div>
        </div>
      )}

      {/* Link metadata preview */}

      <div className="border-t border-border p-4">
        <p className="font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE
        </p>

        <p className="mt-2 text-sm font-semibold">
          AI Cost Optimization Report
        </p>

        <p className="mt-2 text-[11px] leading-relaxed text-muted">
          Explore estimated AI infrastructure costs, model alternatives and
          optimization opportunities.
        </p>
      </div>
    </div>
  );
};

/* ====================================================== */
/* PRIVACY INFORMATION                                    */
/* ====================================================== */

const PrivacyInformation = () => (
  <div className="rounded-2xl border border-border bg-background/40 p-5">
    <div className="flex items-center gap-2">
      <ShieldCheck size={18} className="text-primary" />

      <h3 className="text-sm font-semibold">Privacy-first sharing</h3>
    </div>

    <div className="mt-4 grid gap-4 sm:grid-cols-2">
      <div>
        <p className="font-mono text-[9px] tracking-widest text-primary">
          INCLUDED
        </p>

        <div className="mt-3 space-y-3">
          {[
            "Estimated costs and savings",
            "Model recommendations",
            "Optimization strategies",
            "Workload usage statistics",
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-2 text-[11px] text-muted"
            >
              <CheckCircle2
                size={13}
                className="mt-0.5 shrink-0 text-primary"
              />

              {item}
            </div>
          ))}
        </div>
      </div>

      <div>
        <p className="font-mono text-[9px] tracking-widest text-muted">
          EXCLUDED
        </p>

        <div className="mt-3 space-y-3">
          {[
            "Email address",
            "Company and role",
            "Original workload names",
            "Original AI intake text",
          ].map((item) => (
            <div
              key={item}
              className="flex items-start gap-2 text-[11px] text-muted"
            >
              <LockKeyhole size={13} className="mt-0.5 shrink-0 text-muted" />

              {item}
            </div>
          ))}
        </div>
      </div>
    </div>

    <p className="mt-5 border-t border-border pt-4 text-[11px] leading-relaxed text-muted">
      Anyone with the generated link can view the public report. Usage
      statistics and cost estimates may still contain commercially sensitive
      information.
    </p>
  </div>
);

/* ====================================================== */
/* MAIN SHARE REPORT COMPONENT                            */
/* ====================================================== */

const ShareReport = ({
  report,
  onShare,
  onRevoked,
  disabled = false,
}: ShareReportProps) => {
  const reduceMotion = useReducedMotion();

  const sectionId = useId();

  const generationLock = useRef(false);
  const revokeController = useRef<AbortController | null>(null);

  const linkInputRef = useRef<HTMLInputElement>(null);

  const [status, setStatus] = useState<ShareStatus>("idle");

  const [consent, setConsent] = useState(false);

  const [sharedReport, setSharedReport] = useState<ShareReportResponse | null>(
    null,
  );

  const [error, setError] = useState("");

  const [feedback, setFeedback] = useState("");

  const [copied, setCopied] = useState(false);

  const isGenerating = status === "generating";

  const [availability, setAvailability] = useState<"checking" | "ready" | "revoked" | "error">("checking");
  const [attempt, setAttempt] = useState(0);
  const hasShare = Boolean(onShare);
  const unavailable = disabled || !hasShare || availability !== "ready";

  // Restore existing links only for the private report owner.
  useEffect(() => {
    if (disabled || !hasShare) return;
    const controller = new AbortController();
    void getShareStatus(report.id, controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      if (result.status === "active") {
        if (!isSafePublicUrl(result.report.publicUrl) || !isSafePublicUrl(result.report.ogImageUrl)) {
          throw new Error("The generated report URL is invalid.");
        }
        setSharedReport(result.report);
        setStatus("success");
        setAvailability("ready");
      } else {
        setSharedReport(null);
        onRevoked?.();
        setStatus("idle");
        setAvailability(result.status === "revoked" ? "revoked" : "ready");
      }
    }).catch((err: unknown) => {
      if (controller.signal.aborted) return;
      setSharedReport(null);
      setAvailability("error");
      setError(err instanceof Error ? err.message : "Unable to check sharing status.");
    });
    return () => controller.abort();
  }, [report.id, disabled, hasShare, attempt, onRevoked]);

  useEffect(() => () => revokeController.current?.abort(), []);

  const refreshSharing = () => {
    setSharedReport(null);
    setCopied(false);
    setAvailability("checking");
    setAttempt((value) => value + 1);
  };

  const handleRevoke = async () => {
    if (disabled || !sharedReport || generationLock.current || revokeController.current) return;
    if (!window.confirm("Permanently revoke this link? Anyone using it will lose access. The private report will remain available.")) return;
    const controller = new AbortController();
    revokeController.current = controller;
    setSharedReport(null);
    setAvailability("checking");
    setCopied(false);
    setConsent(false);
    setError("");
    setFeedback("");
    try {
      await revokeReportLink(report.id, controller.signal);
      if (controller.signal.aborted) return;
      onRevoked?.();
      setStatus("idle");
      setAvailability("revoked");
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Revocation could not be confirmed.");
      // A lost response may still mean the server revoked the link.
      refreshSharing();
    } finally {
      if (revokeController.current === controller) revokeController.current = null;
    }
  };

  const nativeSharingAvailable =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  /* ==================================================== */
  /* GENERATE PUBLIC REPORT                               */
  /* ==================================================== */

  const handleGenerate = async () => {
    if (
      unavailable ||
      !onShare ||
      !consent ||
      generationLock.current ||
      sharedReport
    ) {
      return;
    }

    generationLock.current = true;

    setStatus("generating");
    setError("");
    setFeedback("");

    try {
      const response = await onShare({
        reportId: report.id,
      });

      const validation = shareReportResponseSchema.safeParse(response);

      if (!validation.success) {
        throw new Error("The sharing service returned an invalid response.");
      }

      if (
        !isSafePublicUrl(validation.data.publicUrl) ||
        !isSafePublicUrl(validation.data.ogImageUrl)
      ) {
        throw new Error("The generated report URL is invalid.");
      }

      setSharedReport(validation.data);
      setStatus("success");

      setFeedback("Your public report link is ready.");
    } catch (err) {
      setStatus("error");

      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate a public report. Please try again.",
      );
      refreshSharing();
    } finally {
      generationLock.current = false;
    }
  };

  /* ==================================================== */
  /* COPY PUBLIC LINK                                     */
  /* ==================================================== */

  const handleCopy = async () => {
    if (!sharedReport || disabled) return;

    setFeedback("");

    try {
      if (!navigator.clipboard) {
        throw new Error("Clipboard unavailable");
      }

      await navigator.clipboard.writeText(sharedReport.publicUrl);

      setCopied(true);
      setFeedback("Public report link copied.");
    } catch {
      setCopied(false);

      linkInputRef.current?.focus();
      linkInputRef.current?.select();

      setFeedback(
        "Automatic copying is unavailable. Select and copy the report link manually.",
      );
    }
  };

  /* ==================================================== */
  /* NATIVE SHARING                                       */
  /* ==================================================== */

  const handleNativeShare = async () => {
    if (!sharedReport || disabled || !nativeSharingAvailable) {
      return;
    }

    try {
      await navigator.share({
        title: "TokenWise — AI Cost Optimization Report",
        text: "Explore my AI cost optimization insights with TokenWise.",
        url: sharedReport.publicUrl,
      });

      setFeedback("Sharing completed.");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      setFeedback(
        "Device sharing is unavailable. You can copy the report link instead.",
      );
    }
  };

  /* ==================================================== */
  /* SOCIAL SHARE LINKS                                   */
  /* ==================================================== */

  const linkedInUrl = sharedReport
    ? `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        sharedReport.publicUrl,
      )}`
    : "";

  const xUrl = sharedReport
    ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        "Explore my AI cost optimization report with TokenWise. Spend Less. Build More.",
      )}&url=${encodeURIComponent(sharedReport.publicUrl)}`
    : "";

  /* ==================================================== */
  /* RENDER                                               */
  /* ==================================================== */

  return (
    <section
      aria-labelledby={`${sectionId}-heading`}
      className="relative isolate min-w-0 overflow-hidden rounded-[30px] border border-primary/15 bg-linear-to-br from-surface via-background to-background"
    >
      {/* Metallic reflection */}

      <div className="absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

      {/* Background lighting */}

      <div className="absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-primary/5 blur-[120px]" />

      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT — 3D EXPERIENCE */}

        <div className="min-w-0 border-b border-border p-6 sm:p-8 lg:border-r lg:border-b-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
            <Sparkles size={14} className="text-primary" />

            <span className="font-mono text-[9px] tracking-widest text-primary">
              SHAREABLE INTELLIGENCE
            </span>
          </div>

          <h2
            id={`${sectionId}-heading`}
            className="mt-5 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
          >
            Your insights.
            <br />
            <span className="text-primary">Beyond boundaries.</span>
          </h2>

          <p className="mt-4 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            Turn your optimization analysis into a shareable report and
            collaborate with your team using a unique public link.
          </p>

          <ShareProcessor status={status} />

          {/* Report metadata */}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-background/60 p-4">
              <FileChartColumn size={19} className="text-primary" />

              <p className="mt-4 text-[10px] text-muted">Workloads Analyzed</p>

              <p className="mt-2 font-display text-2xl font-semibold">
                {String(report.metrics.totalWorkloads).padStart(2, "0")}
              </p>
            </div>

            <div className="rounded-2xl border border-primary/10 bg-primary/[0.025] p-4">
              <Zap size={19} className="text-primary" />

              <p className="mt-4 text-[10px] text-muted">
                {report.summary.annualSavings < 0
                  ? "Annual Cost Increase"
                  : "Annual Savings"}
              </p>

              <p
                title={currency.format(Math.abs(report.summary.annualSavings))}
                className={`mt-2 break-all font-display text-2xl font-semibold ${
                  report.summary.annualSavings < 0
                    ? "text-amber-300"
                    : "text-primary"
                }`}
              >
                {compactCurrency.format(Math.abs(report.summary.annualSavings))}
              </p>
            </div>
          </div>

          {/* Privacy details */}

          <div className="mt-5">
            <PrivacyInformation />
          </div>
        </div>

        {/* RIGHT — SHARE WORKSPACE */}

        <div className="min-w-0 p-6 sm:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
              <Share2 size={23} strokeWidth={1.5} />
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold">
                Share Your Report
              </h3>

              <p className="mt-1 text-[11px] text-muted">
                Generate a public report link
              </p>
            </div>
          </div>

          {/* Social preview */}

          <div className="mt-6">
            <ReportPreview report={report} sharedReport={sharedReport} />
          </div>

          <AnimatePresence mode="wait">
            {!sharedReport ? (
              <motion.div
                key="generate"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                  ease,
                }}
                className="mt-6 space-y-4"
              >
                {/* Availability notice */}

                {unavailable && (
                  <div
                    role="status"
                    className="flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-400/[0.025] p-4"
                  >
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-amber-300"
                    />

                    <p className="text-xs leading-relaxed text-muted">
                      {disabled || !hasShare
                        ? "Sharing is unavailable in this preview."
                        : availability === "checking"
                          ? "Checking your private report's sharing status…"
                          : availability === "revoked"
                            ? "This link was permanently revoked. Create a new optimization report if you want to publish again."
                            : "Sharing status could not be verified."}
                    </p>
                  </div>
                )}

                {availability === "error" && !disabled && hasShare && (
                  <button type="button" onClick={refreshSharing} className="w-full rounded-xl border border-border p-3 text-xs text-primary">Retry sharing status</button>
                )}

                {/* Explicit publishing consent */}

                <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary/10 bg-primary/[0.025] p-4">
                  <input
                    type="checkbox"
                    checked={consent}
                    disabled={unavailable || isGenerating}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-1 size-4 shrink-0 accent-primary"
                  />

                  <div>
                    <p className="text-xs font-medium">
                      Publish a public report
                    </p>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted">
                      I understand that anyone with the generated link can view
                      the report's shared cost and usage information.
                    </p>
                  </div>
                </label>

                {/* Generate button */}

                <motion.button
                  type="button"
                  disabled={unavailable || !consent || isGenerating}
                  onClick={handleGenerate}
                  whileHover={
                    reduceMotion || unavailable || !consent || isGenerating
                      ? undefined
                      : { y: -2 }
                  }
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  className="flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-primary px-5 text-sm font-semibold text-background shadow-[0_5px_0_#77951A,0_0_30px_#C2F52715] transition-opacity disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                >
                  {isGenerating ? (
                    <>
                      <LoaderCircle
                        size={19}
                        className={reduceMotion ? "" : "animate-spin"}
                      />
                      Generating Report...
                    </>
                  ) : (
                    <>
                      <Link2 size={19} />
                      Generate Public Link
                      <ArrowUpRight size={18} className="ml-auto" />
                    </>
                  )}
                </motion.button>

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4"
                  >
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-red-400"
                    />

                    <p className="text-xs leading-relaxed text-red-300">
                      {error}
                    </p>
                  </div>
                )}
              </motion.div>
            ) : (
              /* ======================================== */
              /* GENERATED REPORT                         */
              /* ======================================== */

              <motion.div
                key="generated"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                  ease,
                }}
                className="mt-6 space-y-5"
              >
                {/* Success indicator */}

                <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
                  <CheckCircle2 size={20} className="shrink-0 text-primary" />

                  <div>
                    <p className="text-xs font-semibold text-primary">
                      Public report ready
                    </p>

                    <p className="mt-1 text-[11px] leading-relaxed text-muted">
                      Your report can now be accessed by anyone with its public
                      link.
                    </p>
                  </div>
                </div>

                {/* Public URL */}

                <div>
                  <label
                    htmlFor={`${sectionId}-url`}
                    className="text-xs font-medium"
                  >
                    Public Report Link
                  </label>

                  <div className="mt-3 flex min-w-0 gap-2">
                    <input
                      ref={linkInputRef}
                      id={`${sectionId}-url`}
                      type="url"
                      readOnly
                      value={sharedReport.publicUrl}
                      onFocus={(event) => event.currentTarget.select()}
                      className="min-h-12 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 font-mono text-[11px] text-muted outline-none focus:border-primary/40"
                    />

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={handleCopy}
                      className="flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-background disabled:opacity-40"
                    >
                      {copied ? <Check size={17} /> : <Copy size={17} />}

                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                {/* Open report */}

                <a
                  href={sharedReport.publicUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-primary/15 bg-primary/5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                >
                  <Globe2 size={17} />
                  Open Public Report
                  <ExternalLink size={14} />
                </a>

                {/* Social sharing */}

                <div className="border-t border-border pt-5">
                  <p className="font-mono text-[9px] tracking-widest text-muted">
                    SHARE WITH YOUR NETWORK
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <a
                      href={linkedInUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={actionClass}
                    >
                      <FaLinkedinIn size={17} />
                      LinkedIn
                    </a>

                    <a
                      href={xUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={actionClass}
                    >
                      <XIcon />
                      Share on X
                    </a>

                    {nativeSharingAvailable && (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={handleNativeShare}
                        className={`${actionClass} col-span-2 disabled:opacity-40`}
                      >
                        <Send size={17} />
                        More Sharing Options
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-3 border-t border-border pt-5">
                  <p className="text-xs leading-relaxed text-muted">
                    Revoking disables future access to the link and its preview image.
                    It cannot remove copies already saved by others.
                  </p>
                  <button type="button" onClick={handleRevoke} disabled={disabled}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 text-xs font-semibold text-red-300 transition hover:bg-red-400/10 disabled:opacity-40">
                    <LockKeyhole size={16} /> Permanently revoke public link
                  </button>
                  <button type="button" onClick={refreshSharing} disabled={disabled}
                    className="w-full text-xs text-muted hover:text-primary disabled:opacity-40">
                    Refresh sharing status
                  </button>
                  {error && <p role="alert" className="text-xs text-red-300">{error}</p>}
                </div>

                {/* Accessible feedback */}

                <p
                  role="status"
                  aria-live="polite"
                  className="text-[11px] leading-relaxed text-muted"
                >
                  {feedback}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Privacy footer */}

          <div className="mt-6 flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4">
            <LockKeyhole size={16} className="mt-0.5 shrink-0 text-primary" />

            <p className="text-[10px] leading-relaxed text-muted">
              Public reports must exclude personal information through
              server-side sanitization.
              <Link
                to="/privacy"
                className="ml-1 inline-flex items-center gap-1 text-primary hover:underline"
              >
                Privacy Policy
                <ArrowUpRight size={11} />
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Branding strip */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-6 py-4 sm:px-8">
        <span className="flex items-center gap-2 text-[10px] text-muted">
          <ShieldCheck size={15} className="text-primary" />
          Public sharing is optional.
        </span>

        <span className="font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / REPORT DISTRIBUTION
        </span>
      </div>
    </section>
  );
};

export default ShareReport;

