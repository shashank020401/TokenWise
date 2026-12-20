import {
  useId,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Mail,
  Send,
  ArrowUpRight,
  ArrowRight,
  Building2,
  BriefcaseBusiness,
  CircleDollarSign,
  ShieldCheck,
  LockKeyhole,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Sparkles,
  BellRing,
  FileChartColumn,
  Zap,
  ChevronDown,
} from "lucide-react";

import { Link } from "react-router-dom";

import { leadCaptureRequestSchema } from "../../schemas/resultsSchema";
import { requestPricingSubscription } from "../../services/subscriptionService";

import type {
  OptimizationReport,
  LeadCaptureRequest,
  LeadCaptureResponse,
  SpendBand,
} from "../../types/results";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface LeadCaptureProps {
  report: OptimizationReport;
  onSubmit?: (
    payload: LeadCaptureRequest
  ) => Promise<LeadCaptureResponse>;
  disabled?: boolean;
}

interface LeadForm {
  email: string;
  company: string;
  role: string;
  monthlySpendBand: SpendBand | "";
  pricingUpdatesConsent: boolean;
}

type FormErrors = Partial<
  Record<keyof LeadForm, string>
>;

type PricingRequestStatus = "not-requested" | "requested" | "failed";

type SubmissionStatus =
  | "idle"
  | "submitting"
  | "success"
  | "error";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const initialForm: LeadForm = {
  email: "",
  company: "",
  role: "",
  monthlySpendBand: "",
  pricingUpdatesConsent: false,
};

const currencyFormatter = new Intl.NumberFormat(
  "en-US",
  {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }
);

const spendBands: {
  value: SpendBand;
  label: string;
}[] = [
  {
    value: "under-50",
    label: "Under $50",
  },
  {
    value: "50-250",
    label: "$50 – $250",
  },
  {
    value: "250-1000",
    label: "$250 – $1,000",
  },
  {
    value: "1000-5000",
    label: "$1,000 – $5,000",
  },
  {
    value: "5000-plus",
    label: "$5,000+",
  },
];

const inputClass =
  "min-h-12 w-full rounded-xl border border-border bg-background/70 px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-primary/40 focus:ring-2 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-60";

/* ====================================================== */
/* 3D EMAIL PROCESSOR                                     */
/* ====================================================== */

const EmailProcessor = ({
  status,
}: {
  status: SubmissionStatus;
}) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useSpring(0, {
    stiffness: 120,
    damping: 20,
  });

  const rotateY = useSpring(0, {
    stiffness: 120,
    damping: 20,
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

    rotateX.set(
      ((event.clientY - rect.top) /
        rect.height -
        0.5) *
        -25
    );

    rotateY.set(
      ((event.clientX - rect.left) /
        rect.width -
        0.5) *
        25
    );
  };

  const success = status === "success";
  const submitting = status === "submitting";

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        rotateX.set(0);
        rotateY.set(0);
      }}
      className="relative flex h-[300px] items-center justify-center overflow-hidden sm:h-[340px]"
      style={{ perspective: 1200 }}
    >
      {/* Ambient glow */}

      <div className="absolute size-52 rounded-full bg-primary/10 blur-[90px]" />

      {/* Technical grid */}

      <div className="absolute inset-0 bg-[linear-gradient(#C2F52708_1px,transparent_1px),linear-gradient(90deg,#C2F52708_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />

      {/* Orbital rings */}

      {[160, 210, 260].map((size, index) => (
        <motion.div
          key={size}
          animate={
            reduceMotion
              ? undefined
              : {
                  rotate:
                    index % 2 === 0 ? 360 : -360,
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
          className="absolute rounded-full border border-dashed border-primary/20"
        >
          <span className="absolute top-0 left-1/2 size-2 rounded-full bg-primary shadow-[0_0_15px_#C2F527]" />
        </motion.div>
      ))}

      {/* Floating processor */}

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : { y: [0, -8, 0] }
        }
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
        className="relative size-36"
      >
        {/* Metallic layers */}

        {[36, 24, 12].map((depth, index) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(-${depth}px)`,
            }}
            className={`absolute inset-0 rotate-45 rounded-[32px] border border-primary/15 ${
              index % 2 === 0
                ? "bg-background"
                : "bg-surface"
            }`}
          />
        ))}

        {/* Processor surface */}

        <div className="absolute inset-0 rotate-45 rounded-[32px] border border-primary/30 bg-linear-to-br from-primary/15 via-surface to-background shadow-[0_0_50px_#C2F52720]" />

        {/* Processor core */}

        <div className="absolute inset-5 flex items-center justify-center rounded-[24px] border border-primary/25 bg-background/90 shadow-[0_0_35px_#C2F52715]">
          <AnimatePresence mode="wait">
            <motion.div
              key={status}
              initial={
                reduceMotion
                  ? false
                  : { scale: 0.8, opacity: 0 }
              }
              animate={{ scale: 1, opacity: 1 }}
              exit={
                reduceMotion
                  ? undefined
                  : { scale: 0.8, opacity: 0 }
              }
              transition={{
                duration: reduceMotion ? 0 : 0.25,
              }}
            >
              {success ? (
                <CheckCircle2
                  size={46}
                  strokeWidth={1.5}
                  className="text-primary"
                />
              ) : submitting ? (
                <LoaderCircle
                  size={44}
                  strokeWidth={1.5}
                  className={`text-primary ${
                    reduceMotion ? "" : "animate-spin"
                  }`}
                />
              ) : (
                <Mail
                  size={46}
                  strokeWidth={1.4}
                  className="text-primary drop-shadow-[0_0_15px_#C2F52750]"
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Floating information cards */}

      <motion.div
        whileHover={
          reduceMotion ? undefined : { y: -4 }
        }
        className="absolute top-8 right-2 rounded-xl border border-primary/15 bg-background/95 p-3 shadow-xl sm:right-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <FileChartColumn size={17} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">
              DELIVERY
            </p>

            <p className="mt-1 text-[10px] font-medium">
              Optimization Report
            </p>
          </div>
        </div>
      </motion.div>

      <motion.div
        whileHover={
          reduceMotion ? undefined : { y: -4 }
        }
        className="absolute bottom-8 left-2 rounded-xl border border-border bg-background/95 p-3 shadow-xl sm:left-5"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex size-8 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <ShieldCheck size={17} />
          </div>

          <div>
            <p className="font-mono text-[8px] text-muted">
              PRIVACY
            </p>

            <p className="mt-1 text-[10px] font-medium">
              Optional Subscription
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* SAVINGS PREVIEW                                        */
/* ====================================================== */

const SavingsPreview = ({
  report,
}: {
  report: OptimizationReport;
}) => {
  const annualSavings = report.summary.annualSavings;

  const positive = annualSavings > 0;
  const negative = annualSavings < 0;

  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-primary/[0.025] p-5">
      <div className="absolute -top-16 -right-16 -z-10 size-40 rounded-full bg-primary/5 blur-3xl" />

      <div className="flex items-center gap-2">
        <Zap
          size={15}
          className="text-primary"
        />

        <span className="font-mono text-[9px] tracking-widest text-muted">
          YOUR OPTIMIZATION POTENTIAL
        </span>
      </div>

      <p
        className={`mt-4 break-all font-display text-4xl font-semibold tracking-tight ${
          negative
            ? "text-amber-300"
            : positive
              ? "text-primary"
              : "text-foreground"
        }`}
      >
        {currencyFormatter.format(
          Math.abs(annualSavings)
        )}
      </p>

      <p className="mt-2 text-xs text-muted">
        {negative
          ? "Estimated annual cost increase"
          : positive
            ? "Estimated annual savings"
            : "Estimated annual cost change"}
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div>
          <p className="text-[10px] text-muted">
            Workloads Analyzed
          </p>

          <p className="mt-2 font-display text-xl font-semibold">
            {String(report.metrics.totalWorkloads).padStart(
              2,
              "0"
            )}
          </p>
        </div>

        <div>
          <p className="text-[10px] text-muted">
            Applied Strategies
          </p>

          <p className="mt-2 font-display text-xl font-semibold">
            {String(
              report.metrics.appliedStrategies
            ).padStart(2, "0")}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* FIELD ERROR                                            */
/* ====================================================== */

const FieldError = ({
  id,
  message,
}: {
  id: string;
  message?: string;
}) => {
  if (!message) return null;

  return (
    <p
      id={id}
      className="mt-2 flex items-start gap-1.5 text-[11px] text-red-400"
    >
      <AlertCircle
        size={13}
        className="mt-0.5 shrink-0"
      />

      {message}
    </p>
  );
};

/* ====================================================== */
/* SUCCESS STATE                                          */
/* ====================================================== */

const SubmissionSuccess = ({
  response,
  email,
  pricingStatus,
}: {
  response: LeadCaptureResponse;
  email: string;
  pricingStatus: PricingRequestStatus;
}) => {
  const reduceMotion = useReducedMotion();

  const deliveryMessage =
    response.emailStatus === "sent"
      ? "Your report email has been accepted for delivery."
      : response.emailStatus === "queued"
        ? "Your report email is pending or its delivery is unconfirmed."
        : "Your request was saved, but email delivery failed.";

  return (
    <motion.div
      role="status"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{ opacity: 1, y: 0 }}
      className="flex min-h-[420px] flex-col items-center justify-center text-center"
    >
      <div className="relative size-24">
        <div className="absolute inset-0 translate-y-3 rounded-[28px] border border-primary/10 bg-background" />

        <div className="absolute inset-0 translate-y-1.5 rounded-[28px] border border-primary/15 bg-surface" />

        <div className="absolute inset-0 flex items-center justify-center rounded-[28px] border border-primary/25 bg-primary/5 shadow-[0_0_40px_#C2F52715]">
          {response.emailStatus === "failed" ? (
            <AlertCircle
              size={42}
              strokeWidth={1.5}
              className="text-amber-300"
            />
          ) : (
            <CheckCircle2
              size={42}
              strokeWidth={1.5}
              className="text-primary"
            />
          )}
        </div>
      </div>

      <span className="mt-8 font-mono text-[10px] tracking-widest text-primary">
        REQUEST RECEIVED
      </span>

      <h3 className="mt-4 font-display text-3xl font-semibold tracking-tight">
        {response.emailStatus === "failed"
          ? "Request saved."
          : "You're all set."}
      </h3>

      <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
        {deliveryMessage}
      </p>

      <div className="mt-5 max-w-full rounded-xl border border-border bg-background/60 px-5 py-3">
        <p className="break-all font-mono text-xs">
          {email}
        </p>
      </div>

      {pricingStatus === "requested" && (
        <div className="mt-5 flex items-start gap-2 text-left text-xs leading-relaxed text-primary">
          <BellRing size={15} className="shrink-0" />
          Pricing update request received. If confirmation is needed, check your inbox. You are not subscribed until confirmed.
        </div>
      )}
      {pricingStatus === "failed" && (
        <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-300">
          Your report request is saved, but the pricing update request could not be confirmed.
          <Link to="/pricing-updates" className="mt-2 block font-medium underline">Try pricing updates separately</Link>
        </div>
      )}

      <Link
        to="/optimizer"
        className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary/15 bg-primary/5 px-5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
      >
        Optimize Another Workload

        <ArrowRight size={15} />
      </Link>
    </motion.div>
  );
};

/* ====================================================== */
/* MAIN LEAD CAPTURE                                      */
/* ====================================================== */

const LeadCapture = ({
  report,
  onSubmit,
  disabled = false,
}: LeadCaptureProps) => {
  const reduceMotion = useReducedMotion();

  const formId = useId();

  const submissionLock = useRef(false);

  const [form, setForm] =
    useState<LeadForm>(initialForm);

  const [errors, setErrors] =
    useState<FormErrors>({});

  const [status, setStatus] =
    useState<SubmissionStatus>("idle");

  const [submissionError, setSubmissionError] =
    useState("");

  const [response, setResponse] =
    useState<LeadCaptureResponse | null>(null);

  const [pricingStatus, setPricingStatus] = useState<PricingRequestStatus>("not-requested");

  const [showOptional, setShowOptional] =
    useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      600px circle at ${mouseX}px ${mouseY}px,
      #C2F5270C,
      transparent 75%
    )
  `;

  const pricingUpdatesMode =
    report.messaging.showPricingUpdates;

  const isSubmitting = status === "submitting";

  const unavailable = disabled || !onSubmit;

  const formDisabled =
    unavailable || isSubmitting;

  const updateField = <K extends keyof LeadForm>(
    field: K,
    value: LeadForm[K]
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));

    setSubmissionError("");

    setStatus((previous) =>
      previous === "error" ? "idle" : previous
    );
  };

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

  /* ==================================================== */
  /* FORM SUBMISSION                                      */
  /* ==================================================== */

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      unavailable ||
      !onSubmit ||
      submissionLock.current ||
      status === "success"
    ) {
      return;
    }

    setErrors({});
    setSubmissionError("");
    setPricingStatus("not-requested");

    const payload: LeadCaptureRequest = {
      reportId: report.id,
      email: form.email.trim(),
      pricingUpdatesConsent:
        form.pricingUpdatesConsent,

      ...(form.company.trim()
        ? { company: form.company.trim() }
        : {}),

      ...(form.role.trim()
        ? { role: form.role.trim() }
        : {}),

      ...(form.monthlySpendBand
        ? {
            monthlySpendBand:
              form.monthlySpendBand,
          }
        : {}),
    };

    const validation =
      leadCaptureRequestSchema.safeParse(payload);

    if (!validation.success) {
      const fieldErrors: FormErrors = {};
      let generalError = "";

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (
          typeof field === "string" &&
          Object.prototype.hasOwnProperty.call(
            initialForm,
            field
          )
        ) {
          const key = field as keyof LeadForm;

          if (!fieldErrors[key]) {
            fieldErrors[key] = issue.message;
          }
        } else {
          generalError =
            "The report request is invalid. Please reload your report.";
        }
      });

      setErrors(fieldErrors);

      if (
        fieldErrors.company ||
        fieldErrors.role ||
        fieldErrors.monthlySpendBand
      ) {
        setShowOptional(true);
      }

      if (generalError) {
        setSubmissionError(generalError);
      }

      return;
    }

    submissionLock.current = true;
    setStatus("submitting");

    try {
      const result = await onSubmit(validation.data);

      if (!result.success) {
        throw new Error(
          result.message ||
            "Unable to submit your request."
        );
      }

      setResponse(result);
      // Separate opt-in request; never turn a saved report into a failed report
      // just because the second request could not be completed.
      if (validation.data.pricingUpdatesConsent) {
        try {
          await requestPricingSubscription(validation.data.email, true);
          setPricingStatus("requested");
        } catch {
          setPricingStatus("failed");
        }
      }
      setStatus("success");
    } catch (error) {
      setSubmissionError(
        error instanceof Error
          ? error.message
          : "Unable to submit your request. Please try again."
      );

      setStatus("error");
    } finally {
      submissionLock.current = false;
    }
  };

  /* ==================================================== */
  /* RENDER                                               */
  /* ==================================================== */

  return (
    <section
      id="lead-capture"
      aria-labelledby={`${formId}-heading`}
      onPointerMove={handlePointerMove}
      className="group relative isolate min-w-0 overflow-hidden rounded-[30px] border border-primary/15 bg-linear-to-br from-surface via-background to-background"
    >
      {/* Interactive lighting */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Metallic reflection */}

      <div className="absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

      <div className="absolute -top-32 -right-32 -z-10 size-96 rounded-full bg-primary/5 blur-[120px]" />

      <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
        {/* LEFT — VISUAL EXPERIENCE */}

        <div className="relative min-w-0 border-b border-border p-6 sm:p-8 lg:border-r lg:border-b-0">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
            <Sparkles
              size={14}
              className="text-primary"
            />

            <span className="font-mono text-[9px] tracking-widest text-primary">
              PERSONALIZED INSIGHTS
            </span>
          </div>

          <h2
            id={`${formId}-heading`}
            className="mt-5 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
          >
            {pricingUpdatesMode
              ? "Stay ahead of"
              : "Your savings."}

            <br />

            <span className="text-primary">
              {pricingUpdatesMode
                ? "AI pricing."
                : "Your inbox."}
            </span>
          </h2>

          <p className="mt-4 max-w-md text-xs leading-relaxed text-muted sm:text-sm">
            Receive your personalized optimization report
            and optionally stay informed about future AI
            pricing changes.
          </p>

          <EmailProcessor status={status} />

          <SavingsPreview report={report} />

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3">
            {[
              "No account required",
              "Optional subscription",
              "Personalized report",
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
        </div>

        {/* RIGHT — LEAD CAPTURE FORM */}

        <div className="min-w-0 p-6 sm:p-8 lg:p-10">
          <AnimatePresence mode="wait">
            {status === "success" && response ? (
              <SubmissionSuccess
                key="success"
                response={response}
                email={form.email.trim()}
                pricingStatus={pricingStatus}
              />
            ) : (
              <motion.div
                key="form"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0 }
                }
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                  ease,
                }}
              >
                {/* Form heading */}

                <div className="flex size-12 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52708]">
                  <Mail size={23} strokeWidth={1.5} />
                </div>

                <h3 className="mt-5 font-display text-2xl font-semibold tracking-tight">
                  Get your optimization report
                </h3>

                <p className="mt-3 text-xs leading-relaxed text-muted">
                  Enter your email to receive your cost
                  analysis, savings estimates and
                  optimization recommendations.
                </p>

                {/* Backend availability notice */}

                {unavailable && (
                  <div
                    role="status"
                    className="mt-5 flex items-start gap-3 rounded-xl border border-amber-400/15 bg-amber-400/[0.025] p-4"
                  >
                    <AlertCircle
                      size={17}
                      className="mt-0.5 shrink-0 text-amber-300"
                    />

                    <p className="text-xs leading-relaxed text-muted">
                      Email delivery is currently
                      unavailable. Submission will be
                      enabled when the service is
                      connected.
                    </p>
                  </div>
                )}

                <form
                  noValidate
                  onSubmit={handleSubmit}
                  aria-busy={isSubmitting}
                  className="mt-7 space-y-5"
                >
                  {/* EMAIL */}

                  <div>
                    <label
                      htmlFor={`${formId}-email`}
                      className="flex items-center gap-2 text-xs font-medium"
                    >
                      <Mail
                        size={15}
                        className="text-primary"
                      />

                      Email Address

                      <span className="text-primary">
                        *
                      </span>
                    </label>

                    <input
                      id={`${formId}-email`}
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      placeholder="you@example.com"
                      value={form.email}
                      disabled={formDisabled}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={
                        errors.email
                          ? `${formId}-email-error`
                          : undefined
                      }
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value
                        )
                      }
                      className={`mt-3 ${inputClass} ${
                        errors.email
                          ? "border-red-400/50"
                          : ""
                      }`}
                    />

                    <FieldError
                      id={`${formId}-email-error`}
                      message={errors.email}
                    />
                  </div>

                  {/* OPTIONAL DETAILS TOGGLE */}

                  <button
                    type="button"
                    aria-expanded={showOptional}
                    aria-controls={`${formId}-optional`}
                    disabled={formDisabled}
                    onClick={() =>
                      setShowOptional(
                        (previous) => !previous
                      )
                    }
                    className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background/50 px-4 text-xs transition-colors hover:border-primary/20 disabled:opacity-50"
                  >
                    <span className="flex items-center gap-2">
                      <Building2
                        size={16}
                        className="text-primary"
                      />

                      Additional Details

                      <span className="text-[10px] text-muted">
                        Optional
                      </span>
                    </span>

                    <motion.span
                      animate={{
                        rotate: showOptional ? 180 : 0,
                      }}
                      transition={{
                        duration: reduceMotion ? 0 : 0.2,
                      }}
                    >
                      <ChevronDown
                        size={17}
                        className="text-muted"
                      />
                    </motion.span>
                  </button>

                  {/* OPTIONAL FIELDS */}

                  <AnimatePresence initial={false}>
                    {showOptional && (
                      <motion.div
                        id={`${formId}-optional`}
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
                          duration: reduceMotion ? 0 : 0.25,
                        }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-5 rounded-2xl border border-border bg-background/30 p-4 sm:p-5">
                          {/* COMPANY */}

                          <div>
                            <label
                              htmlFor={`${formId}-company`}
                              className="flex items-center gap-2 text-xs font-medium"
                            >
                              <Building2
                                size={15}
                                className="text-primary"
                              />

                              Company
                            </label>

                            <input
                              id={`${formId}-company`}
                              name="company"
                              autoComplete="organization"
                              type="text"
                              maxLength={120}
                              placeholder="Company name"
                              value={form.company}
                              disabled={formDisabled}
                              aria-invalid={Boolean(
                                errors.company
                              )}
                              aria-describedby={
                                errors.company
                                  ? `${formId}-company-error`
                                  : undefined
                              }
                              onChange={(event) =>
                                updateField(
                                  "company",
                                  event.target.value
                                )
                              }
                              className={`mt-3 ${inputClass}`}
                            />

                            <FieldError
                              id={`${formId}-company-error`}
                              message={errors.company}
                            />
                          </div>

                          {/* ROLE */}

                          <div>
                            <label
                              htmlFor={`${formId}-role`}
                              className="flex items-center gap-2 text-xs font-medium"
                            >
                              <BriefcaseBusiness
                                size={15}
                                className="text-primary"
                              />

                              Professional Role
                            </label>

                            <input
                              id={`${formId}-role`}
                              name="role"
                              autoComplete="organization-title"
                              type="text"
                              maxLength={100}
                              placeholder="Developer, CTO, Founder..."
                              value={form.role}
                              disabled={formDisabled}
                              aria-invalid={Boolean(
                                errors.role
                              )}
                              aria-describedby={
                                errors.role
                                  ? `${formId}-role-error`
                                  : undefined
                              }
                              onChange={(event) =>
                                updateField(
                                  "role",
                                  event.target.value
                                )
                              }
                              className={`mt-3 ${inputClass}`}
                            />

                            <FieldError
                              id={`${formId}-role-error`}
                              message={errors.role}
                            />
                          </div>

                          {/* SPENDING BAND */}

                          <div>
                            <label
                              htmlFor={`${formId}-spend`}
                              className="flex items-center gap-2 text-xs font-medium"
                            >
                              <CircleDollarSign
                                size={15}
                                className="text-primary"
                              />

                              Monthly AI Spending
                            </label>

                            <select
                              id={`${formId}-spend`}
                              name="monthlySpendBand"
                              value={form.monthlySpendBand}
                              disabled={formDisabled}
                              aria-invalid={Boolean(
                                errors.monthlySpendBand
                              )}
                              aria-describedby={
                                errors.monthlySpendBand
                                  ? `${formId}-spend-error`
                                  : undefined
                              }
                              onChange={(event) =>
                                updateField(
                                  "monthlySpendBand",
                                  event.target.value as
                                    | SpendBand
                                    | ""
                                )
                              }
                              className={`mt-3 ${inputClass}`}
                            >
                              <option value="">
                                Select spending range
                              </option>

                              {spendBands.map((band) => (
                                <option
                                  key={band.value}
                                  value={band.value}
                                >
                                  {band.label}
                                </option>
                              ))}
                            </select>

                            <FieldError
                              id={`${formId}-spend-error`}
                              message={
                                errors.monthlySpendBand
                              }
                            />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* EXPLICIT PRICING UPDATE CONSENT */}

                  <label
                    htmlFor={`${formId}-consent`}
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-primary/10 bg-primary/[0.025] p-4 transition-colors hover:border-primary/20"
                  >
                    <input
                      id={`${formId}-consent`}
                      type="checkbox"
                      checked={form.pricingUpdatesConsent}
                      disabled={formDisabled}
                      onChange={(event) =>
                        updateField(
                          "pricingUpdatesConsent",
                          event.target.checked
                        )
                      }
                      className="mt-1 size-4 shrink-0 cursor-pointer accent-primary"
                    />

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <BellRing
                          size={15}
                          className="text-primary"
                        />

                        <span className="text-xs font-medium">
                          Keep me updated
                        </span>
                      </div>

                      <p className="mt-2 text-[11px] leading-relaxed text-muted">
                        I agree to receive AI pricing
                        updates and cost optimization
                        insights by email. This is
                        optional and not required to
                        receive my report. A confirmation email is required before activation.
                      </p>
                    </div>
                  </label>

                  <FieldError
                    id={`${formId}-consent-error`}
                    message={
                      errors.pricingUpdatesConsent
                    }
                  />

                  {/* SUBMISSION ERROR */}

                  <AnimatePresence>
                    {submissionError && (
                      <motion.div
                        role="alert"
                        initial={
                          reduceMotion
                            ? false
                            : { opacity: 0, y: -5 }
                        }
                        animate={{
                          opacity: 1,
                          y: 0,
                        }}
                        exit={{ opacity: 0 }}
                        className="flex items-start gap-3 rounded-xl border border-red-400/20 bg-red-400/5 p-4"
                      >
                        <AlertCircle
                          size={17}
                          className="mt-0.5 shrink-0 text-red-400"
                        />

                        <p className="text-xs leading-relaxed text-red-300">
                          {submissionError}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* SUBMIT BUTTON */}

                  <motion.button
                    type="submit"
                    disabled={formDisabled}
                    whileHover={
                      reduceMotion || formDisabled
                        ? undefined
                        : { y: -2 }
                    }
                    whileTap={
                      reduceMotion || formDisabled
                        ? undefined
                        : { scale: 0.98 }
                    }
                    className="relative flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-primary px-5 text-sm font-semibold text-background shadow-[0_5px_0_#77951A,0_0_30px_#C2F52715] transition-opacity disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-white/70 to-transparent"
                    />

                    {isSubmitting ? (
                      <>
                        <LoaderCircle
                          size={19}
                          className={
                            reduceMotion
                              ? ""
                              : "animate-spin"
                          }
                        />

                        Submitting Request...
                      </>
                    ) : (
                      <>
                        <Send size={18} />

                        Email My Report

                        <ArrowRight
                          size={17}
                          className="ml-auto"
                        />
                      </>
                    )}
                  </motion.button>

                  {/* PRIVACY NOTICE */}

                  <div className="flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4">
                    <LockKeyhole
                      size={16}
                      className="mt-0.5 shrink-0 text-primary"
                    />

                    <p className="text-[10px] leading-relaxed text-muted">
                      Your email and optional details
                      are collected to fulfill your
                      request. Pricing updates require
                      separate consent and email confirmation.

                      <Link
                        to="/privacy"
                        className="ml-1 inline-flex items-center gap-1 text-primary hover:underline"
                      >
                        Privacy Policy

                        <ArrowUpRight size={11} />
                      </Link>
                    </p>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* BRANDING STRIP */}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-6 py-4 sm:px-8">
        <span className="flex items-center gap-2 text-[10px] text-muted">
          <ShieldCheck
            size={15}
            className="text-primary"
          />

          Your results remain available without email submission.
        </span>

        <span className="font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / REPORT DELIVERY
        </span>
      </div>
    </section>
  );
};

export default LeadCapture;