import {
  useEffect,
  useRef,
  useState,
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
  Sparkles,
  ArrowUpRight,
  ArrowRight,
  Cpu,
  Layers3,
  Terminal,
  Zap,
  ShieldCheck,
  MessageSquare,
  FileText,
  Code2,
  Database,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  RotateCcw,
  SlidersHorizontal,
  WandSparkles,
  ScanLine,
  X,
} from "lucide-react";

import {
  AI_INPUT_EXAMPLES,
  PROVIDER_OPTIONS,
  TASK_OPTIONS,
  QUALITY_OPTIONS,
} from "../../constants/workloadConstants";

import {
  MAX_AI_INPUT_LENGTH,
  aiInputSchema,
} from "../../schemas/workloadSchema";

import type {
  WorkloadField,
} from "../../types/workload";

import {
  extractWorkloadBatch,
} from "../../services/optimizerService";
import type { AIReviewBatch } from "../../schemas/aiIntakeBatchSchema";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface AIWorkloadInputProps {
  onExtracted: (result: AIReviewBatch) => void;
  onManual: () => void;
  disabled?: boolean;
}

type ExtractionStatus =
  | "idle"
  | "loading"
  | "success"
  | "manual"
  | "error";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const exampleIcons = [
  MessageSquare,
  FileText,
  Code2,
  Database,
];

const fieldLabels: Record<WorkloadField, string> = {
  name: "Workload Name",
  provider: "AI Provider",
  modelId: "AI Model",
  taskType: "Task Type",
  qualityTier: "Quality Requirement",
  monthlyRequests: "Monthly Requests",
  inputTokens: "Input Tokens / Request",
  outputTokens: "Output Tokens / Request",
  repeatedPrefixPercentage: "Repeated Prompt Prefix",
  batchEligiblePercentage: "Batch Eligibility",
};

const numberFormatter = new Intl.NumberFormat("en-US");

/* ====================================================== */
/* FORMAT EXTRACTED VALUES                                */
/* ====================================================== */

const formatFieldValue = (
  field: WorkloadField,
  value: unknown
): string => {
  if (value === undefined || value === null) {
    return "Needs configuration";
  }

  if (field === "provider") {
    return (
      PROVIDER_OPTIONS.find(
        (provider) => provider.id === value
      )?.name ?? String(value)
    );
  }

  if (field === "taskType") {
    return (
      TASK_OPTIONS.find(
        (task) => task.value === value
      )?.label ?? String(value)
    );
  }

  if (field === "qualityTier") {
    return (
      QUALITY_OPTIONS.find(
        (quality) => quality.value === value
      )?.label ?? String(value)
    );
  }

  if (
    field === "repeatedPrefixPercentage" ||
    field === "batchEligiblePercentage"
  ) {
    return `${value}%`;
  }

  if (typeof value === "number") {
    return numberFormatter.format(value);
  }

  return String(value);
};

/* ====================================================== */
/* INTERACTIVE 3D AI CORE                                 */
/* ====================================================== */

const AIIntelligenceCore = ({
  isLoading,
}: {
  isLoading: boolean;
}) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(12);
  const rotateY = useMotionValue(-12);

  const springX = useSpring(rotateX, {
    stiffness: 120,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 120,
    damping: 22,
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

    if (!rect.width || !rect.height) return;

    const x =
      (event.clientX - rect.left) / rect.width - 0.5;

    const y =
      (event.clientY - rect.top) / rect.height - 0.5;

    rotateX.set(12 - y * 30);
    rotateY.set(-12 + x * 30);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        rotateX.set(12);
        rotateY.set(-12);
      }}
      style={{ perspective: 900 }}
      className="relative flex h-40 w-44 shrink-0 items-center justify-center"
    >
      {/* Ambient illumination */}

      <motion.div
        animate={{
          opacity: isLoading ? 0.9 : 0.4,
          scale: isLoading ? 1.2 : 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
        }}
        className="absolute size-24 rounded-full bg-primary/20 blur-[45px]"
      />

      {/* Orbital rings */}

      <motion.div
        animate={{
          rotate:
            isLoading && !reduceMotion ? 360 : 0,
        }}
        transition={
          isLoading && !reduceMotion
            ? {
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }
            : { duration: 0 }
        }
        className="absolute size-36 rounded-full border border-dashed border-primary/20"
      >
        <span className="absolute top-1 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
      </motion.div>

      <div className="absolute size-28 rounded-full border border-primary/10" />

      {/* 3D processor */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 12 : springX,
          rotateY: reduceMotion ? -12 : springY,
          rotateZ: -12,
          transformStyle: "preserve-3d",
        }}
        className="relative size-24"
      >
        {[-24, -18, -12, -6].map((depth) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(${depth}px)`,
            }}
            className="absolute inset-0 rounded-[24px] border border-[#424B2B] bg-linear-to-br from-[#303925] to-[#10140B]"
          />
        ))}

        {/* Processor surface */}

        <div className="absolute inset-0 rounded-[24px] border border-primary/40 bg-linear-to-br from-[#303925] via-[#171C10] to-background shadow-[0_0_30px_#C2F52720]">
          <div className="absolute inset-2 rounded-[18px] border border-primary/15" />

          <div className="absolute inset-4 flex items-center justify-center rounded-xl border border-primary/20 bg-background">
            <Cpu
              size={38}
              strokeWidth={1.3}
              className="text-primary drop-shadow-[0_0_12px_#C2F52750]"
            />
          </div>

          {[
            "top-3 left-3",
            "top-3 right-3",
            "bottom-3 left-3",
            "bottom-3 right-3",
          ].map((position) => (
            <span
              key={position}
              className={`absolute size-1 rounded-full bg-primary/50 ${position}`}
            />
          ))}
        </div>

        {/* Floating intelligence core */}

        <div
          style={{
            transform: "translateZ(28px)",
          }}
          className="absolute inset-[35%] flex items-center justify-center rounded-lg border border-primary/30 bg-[#283513] shadow-[0_0_20px_#C2F52740]"
        >
          <Sparkles
            size={18}
            className="text-primary"
          />
        </div>
      </motion.div>

      {/* Technical indicators */}

      <span className="absolute top-4 right-2 font-mono text-[8px] tracking-wider text-primary/60">
        AI.01
      </span>

      <span className="absolute bottom-3 left-2 font-mono text-[8px] tracking-wider text-muted">
        NLP ENGINE
      </span>
    </div>
  );
};

/* ====================================================== */
/* PROMPT EXAMPLE CARDS                                   */
/* ====================================================== */

interface ExampleCardsProps {
  onSelect: (description: string) => void;
  disabled: boolean;
}

const ExampleCards = ({
  onSelect,
  disabled,
}: ExampleCardsProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-muted">
          Try an example
        </p>

        <span className="font-mono text-[9px] tracking-wider text-muted uppercase">
          Prompt Library
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {AI_INPUT_EXAMPLES.map((example, index) => {
          const Icon =
            exampleIcons[index] ?? Sparkles;

          return (
            <motion.button
              key={example.title}
              type="button"
              disabled={disabled}
              onClick={() =>
                onSelect(example.description)
              }
              whileHover={
                reduceMotion || disabled
                  ? undefined
                  : { y: -3 }
              }
              whileTap={
                reduceMotion || disabled
                  ? undefined
                  : { scale: 0.98 }
              }
              className="group relative isolate flex min-w-0 items-center gap-3 overflow-hidden rounded-xl border border-border bg-surface/70 p-3 text-left transition-colors hover:border-primary/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-br from-primary/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100"
              />

              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
                <Icon
                  size={17}
                  strokeWidth={1.7}
                />
              </div>

              <span className="min-w-0 flex-1 text-xs leading-relaxed font-medium">
                {example.title}
              </span>

              <ArrowUpRight
                size={13}
                className="hidden shrink-0 text-muted transition-colors group-hover:text-primary sm:block"
              />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* ====================================================== */
/* EXTRACTION LOADING STATE                               */
/* ====================================================== */

const ExtractionLoading = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 8 }
      }
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      role="status"
      className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-primary/3 p-5"
    >
      <div className="flex items-center gap-4">
        <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10">
          <LoaderCircle
            size={23}
            className="text-primary motion-safe:animate-spin"
          />
        </div>

        <div>
          <h3 className="text-sm font-semibold">
            Understanding your workload
          </h3>

          <p className="mt-1 text-xs leading-relaxed text-muted">
            Extracting usage metrics, model details
            and optimization requirements.
          </p>
        </div>
      </div>

      {/* Indeterminate progress */}

      <div
        aria-hidden="true"
        className="relative mt-5 h-1 overflow-hidden rounded-full bg-white/5"
      >
        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { x: ["-100%", "350%"] }
          }
          transition={{
            duration: 1.5,
            repeat: reduceMotion ? 0 : Infinity,
            ease: "easeInOut",
          }}
          className="h-full w-1/3 rounded-full bg-primary shadow-[0_0_12px_#C2F527]"
        />
      </div>

      <div className="mt-4 flex items-center gap-2 font-mono text-[10px] text-primary">
        <ScanLine size={13} />

        Processing natural-language input
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* STRUCTURED EXTRACTION PREVIEW                          */
/* ====================================================== */

interface ExtractionPreviewProps {
  result: AIReviewBatch;
  onContinue: () => void;
  onReset: () => void;
}

const ExtractionPreview = ({
  result,
  onContinue,
  onReset,
}: ExtractionPreviewProps) => {
  const reduceMotion = useReducedMotion();

  const fields = Object.entries(
    fieldLabels
  ) as [WorkloadField, string][];

  const [draftIndex, setDraftIndex] = useState(0);
  const draft = result.workloads[draftIndex];
  if (!draft) return null;

  const extractedCount = fields.filter(
    ([field]) => draft.values[field] !== undefined
  ).length;

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        ease,
      }}
      className="overflow-hidden rounded-2xl border border-primary/20 bg-background/60"
    >
      {/* Success header */}

      <div className="flex items-center gap-3 border-b border-border bg-primary/5 p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
          <CheckCircle2 size={23} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold">
            {result.workloads.length} workload{result.workloads.length === 1 ? "" : "s"} extracted
          </h3>

          <p className="mt-1 text-xs text-muted">
            Review your configuration before saving.
          </p>
        </div>

        <span className="rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-1.5 font-mono text-[10px] text-primary">
          {extractedCount}/{fields.length}
        </span>
      </div>

      <div className="space-y-5 p-5">
        {result.workloads.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Preview extracted workloads">
            {result.workloads.map((item, index) => (
              <button type="button" key={index} aria-pressed={draftIndex === index}
                onClick={() => setDraftIndex(index)}
                className={`min-h-10 max-w-full break-words rounded-xl border px-3 text-xs ${draftIndex === index ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted"}`}>
                {index + 1}. {item.values.name || "Unnamed workload"}
              </button>
            ))}
          </div>
        )}
        {/* Extraction statistics */}

        <div className="grid grid-cols-3 gap-2">
          {[
            {
              label: "Extracted",
              value: extractedCount,
              color: "text-primary",
            },
            {
              label: "AI Inferred",
              value: draft.inferredFields.length,
              color: "text-amber-300",
            },
            {
              label: "Missing",
              value: draft.missingFields.length,
              color: "text-muted",
            },
          ].map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-border bg-surface/60 p-3 text-center"
            >
              <p
                className={`font-mono text-xl font-semibold ${metric.color}`}
              >
                {metric.value}
              </p>

              <p className="mt-1 text-[10px] text-muted">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        {/* Extracted field cards */}

        <div className="grid gap-2.5 sm:grid-cols-2">
          {fields.map(([field, label]) => {
            const inference =
              draft.inferredFields.find(
                (item) => item.field === field
              );

            const isMissing =
              draft.missingFields.includes(field);

            return (
              <div
                key={field}
                className={`min-w-0 rounded-xl border p-3.5 ${
                  inference
                    ? "border-amber-400/20 bg-amber-400/5"
                    : isMissing
                      ? "border-dashed border-border bg-surface/30"
                      : "border-border bg-surface/60"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[10px] font-medium text-muted">
                    {label}
                  </p>

                  {inference ? (
                    <span className="rounded-md bg-amber-400/10 px-1.5 py-1 font-mono text-[8px] text-amber-300">
                      INFERRED
                    </span>
                  ) : isMissing ? (
                    <span className="font-mono text-[8px] text-muted">
                      MISSING
                    </span>
                  ) : (
                    <span className="font-mono text-[8px] text-primary">REPORTED</span>
                  )}
                </div>

                <p
                  className={`mt-2 break-words text-sm font-medium ${
                    isMissing
                      ? "text-muted"
                      : "text-foreground"
                  }`}
                >
                  {formatFieldValue(
                    field,
                    draft.values[field]
                  )}
                </p>

                {inference && (
                  <p className="mt-2 text-[10px] leading-relaxed text-amber-200/80">
                    {inference.reason}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* AI warnings */}

        {result.warnings.length > 0 && (
          <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-amber-300">
              <AlertCircle size={15} />

              Extraction notes
            </div>

            <ul className="mt-3 space-y-2">
              {result.warnings.map((warning, index) => (
                <li
                  key={`${index}-${warning}`}
                  className="text-xs leading-relaxed text-muted"
                >
                  • {warning}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Review information */}

        <div className="flex items-start gap-3 rounded-xl border border-primary/10 bg-primary/3 p-4">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-primary"
          />

          <p className="text-xs leading-relaxed text-muted">
            AI-generated values are suggestions.
            You can edit missing or inferred values
            before adding this workload.
          </p>
        </div>

        {/* Preview actions */}

        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <RotateCcw size={15} />

            Start Over
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-background shadow-[0_4px_20px_#C2F52720]"
          >
            <SlidersHorizontal size={17} />

            Review All & Edit

            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
            />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* MAIN AI WORKLOAD INPUT                                 */
/* ====================================================== */

const AIWorkloadInput = ({
  onExtracted,
  onManual,
  disabled = false,
}: AIWorkloadInputProps) => {
  const reduceMotion = useReducedMotion();

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const requestRef =
    useRef<AbortController | null>(null);

  const [description, setDescription] =
    useState("");

  const [status, setStatus] =
    useState<ExtractionStatus>("idle");

  const [error, setError] =
    useState<string | null>(null);

  const [result, setResult] =
    useState<AIReviewBatch | null>(null);

  const isLoading = status === "loading";

  const characterCount = description.length;

  const isValid = aiInputSchema.safeParse({
    description,
  }).success;

  /* Interactive lighting */

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const spotlight = useMotionTemplate`
    radial-gradient(
      400px circle at ${mouseX}px ${mouseY}px,
      #C2F5270D,
      transparent 80%
    )
  `;

  const handlePointerMove = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  /* Cancel request when component unmounts */

  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);

  /* Update description */

  const updateDescription = (value: string) => {
    setDescription(
      value.slice(0, MAX_AI_INPUT_LENGTH)
    );

    setError(null);
    setResult(null);
    setStatus("idle");
  };

  /* Select example */

  const handleExample = (value: string) => {
    updateDescription(value);

    textareaRef.current?.focus();
  };

  /* Extract workload */

  const handleExtract = async () => {
    if (
      disabled ||
      isLoading ||
      requestRef.current
    ) {
      return;
    }

    const validation = aiInputSchema.safeParse({
      description,
    });

    if (!validation.success) {
      setError(
        validation.error.issues[0]?.message ??
          "Enter a valid workload description."
      );

      setStatus("error");
      return;
    }

    const controller = new AbortController();

    requestRef.current = controller;

    setStatus("loading");
    setError(null);
    setResult(null);

    try {
      const extracted = await extractWorkloadBatch(
        validation.data.description,
        controller.signal
      );

      if (controller.signal.aborted) return;

      if (extracted.status === "manual") {
        setError(extracted.message);
        setStatus("manual");
        return;
      }
      setResult(extracted);
      setStatus("success");
    } catch (error) {
      if (controller.signal.aborted) return;

      setError(
        error instanceof Error
          ? error.message
          : "Unable to extract your workload."
      );

      setStatus("error");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
      }
    }
  };

  /* Cancel extraction */

  const handleCancel = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    setStatus("idle");
    setError(null);
  };

  /* Reset composer */

  const handleReset = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    setDescription("");
    setResult(null);
    setError(null);
    setStatus("idle");

    textareaRef.current?.focus();
  };

  /* Manual fallback */

  const handleManual = () => {
    requestRef.current?.abort();
    requestRef.current = null;

    onManual();
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        mouseX.set(-500);
        mouseY.set(-500);
      }}
      className="relative isolate space-y-5"
    >
      {/* Main AI composer */}

      <div className="relative isolate overflow-hidden rounded-[24px] border border-primary/15 bg-background/60">
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
        />

        {/* AI composer header */}

        <div className="relative overflow-hidden border-b border-border p-5 sm:p-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(90deg,transparent,black)]"
          />

          <div className="relative flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5">
                <Sparkles
                  size={13}
                  className="text-primary"
                />

                <span className="font-mono text-[9px] tracking-wider text-primary uppercase">
                  AI Intelligence
                </span>
              </div>

              <h3 className="mt-4 font-display text-2xl leading-tight font-semibold tracking-tight sm:text-3xl">
                Describe your
                <span className="block text-primary">
                  AI workload.
                </span>
              </h3>

              <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted sm:text-sm">
                Tell us how you use AI. We'll extract
                the important details and prepare your
                workload configuration.
              </p>
            </div>

            <div className="hidden sm:block">
              <AIIntelligenceCore
                isLoading={isLoading}
              />
            </div>
          </div>
        </div>

        {/* Prompt composer */}

        <div className="space-y-5 p-5 sm:p-6">
          <div className="relative rounded-2xl border border-border bg-surface/50 transition-colors focus-within:border-primary/35">
            {/* Editor toolbar */}

            <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Terminal
                  size={15}
                  className="text-primary"
                />

                <label
                  htmlFor="ai-workload-description"
                  className="font-mono text-[10px] tracking-wider text-muted uppercase"
                >
                  Workload Prompt
                </label>
              </div>

              <span className="flex items-center gap-1.5 font-mono text-[9px] text-muted">
                <span className="size-1.5 rounded-full bg-primary" />

                Natural Language
              </span>
            </div>

            {/* Textarea */}

            <textarea
              ref={textareaRef}
              id="ai-workload-description"
              value={description}
              disabled={isLoading || disabled}
              maxLength={MAX_AI_INPUT_LENGTH}
              aria-invalid={Boolean(error)}
              aria-describedby="ai-prompt-hint"
              onChange={(event) =>
                updateDescription(event.target.value)
              }
              onKeyDown={(event) => {
                if (
                  (event.ctrlKey || event.metaKey) &&
                  event.key === "Enter" &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();

                  if (isValid) {
                    void handleExtract();
                  }
                }
              }}
              placeholder={
                "Example: We use Gemini for customer support with 100,000 monthly requests, 2,000 input tokens and 500 output tokens per request..."
              }
              className="min-h-44 w-full resize-y bg-transparent p-4 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted/60 disabled:opacity-60"
            />

            {/* Editor footer */}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3">
              <span
                id="ai-prompt-hint"
                className="text-[10px] text-muted"
              >
                Ctrl / ⌘ + Enter to extract
              </span>

              <div className="flex items-center gap-3">
                {description && !isLoading && (
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Clear workload description"
                    className="text-muted transition-colors hover:text-foreground"
                  >
                    <X size={15} />
                  </button>
                )}

                <span
                  className={`font-mono text-[10px] ${
                    characterCount >=
                    MAX_AI_INPUT_LENGTH * 0.9
                      ? "text-amber-300"
                      : "text-muted"
                  }`}
                >
                  {characterCount.toLocaleString()}/
                  {MAX_AI_INPUT_LENGTH.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          {/* Example prompts */}

          <ExampleCards
            onSelect={handleExample}
            disabled={isLoading || disabled}
          />

          {/* Primary extraction action */}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-5">
            <div className="flex items-center gap-2 text-[11px] text-muted">
              <Layers3
                size={15}
                className="text-primary"
              />

              Structured workload extraction
            </div>

            {isLoading ? (
              <button
                type="button"
                onClick={handleCancel}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-border px-5 text-sm font-medium text-muted hover:text-foreground"
              >
                <X size={17} />

                Cancel
              </button>
            ) : (
              <motion.button
                type="button"
                disabled={!isValid || disabled}
                onClick={() => void handleExtract()}
                whileTap={
                  reduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }
                className="group relative isolate inline-flex min-h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-primary bg-linear-to-b from-[#D5FF63] to-primary px-6 text-sm font-bold text-background shadow-[0_3px_0_#789B16,0_6px_25px_#C2F52720] transition-shadow hover:shadow-[0_3px_0_#789B16,0_6px_35px_#C2F52735] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:w-auto"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-white/80 to-transparent"
                />

                <WandSparkles size={18} />

                Extract Workloads

                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                />
              </motion.button>
            )}
          </div>
        </div>
      </div>

      {/* Loading state */}

      <AnimatePresence>
        {isLoading && <ExtractionLoading />}
      </AnimatePresence>

      {/* Error state */}

      <AnimatePresence>
        {error && (
          <motion.div
            role="alert"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 8 }
            }
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5"
          >
            <div className="flex items-start gap-3">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-red-400"
              />

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-red-300">
                  {status === "manual" ? "Manual configuration available" : "Extraction unsuccessful"}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-muted">
                  {error}
                </p>

                <div className="mt-4 flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={!isValid || disabled}
                    onClick={() => void handleExtract()}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-400/20 px-3 text-xs text-red-300 disabled:opacity-40"
                  >
                    <RotateCcw size={14} />

                    Try Again
                  </button>

                  <button
                    type="button"
                    onClick={handleManual}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs text-muted hover:text-foreground"
                  >
                    Configure Manually

                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Successful extraction */}

      {status === "success" && result && (
        <ExtractionPreview
          result={result}
          onContinue={() => onExtracted(result)}
          onReset={handleReset}
        />
      )}

      {/* Privacy and fallback panel */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background/40 p-4">
        <div className="flex items-center gap-2">
          <ShieldCheck
            size={16}
            className="shrink-0 text-primary"
          />

          <span className="text-[11px] text-muted">
            Never include API keys or confidential data.
          </span>
        </div>

        <button
          type="button"
          onClick={handleManual}
          className="group inline-flex min-h-10 items-center gap-2 text-xs font-medium text-primary"
        >
          <Zap size={14} />

          Use Manual Input

          <ArrowUpRight
            size={13}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </button>
      </div>
    </div>
  );
};

export default AIWorkloadInput;
