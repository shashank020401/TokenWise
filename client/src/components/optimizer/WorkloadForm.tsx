import {
  useState,
  type FormEvent,
  type ReactNode,
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  Layers3,
  Cpu,
  Sparkles,
  Calculator,
  ArrowRight,
  ArrowDownLeft,
  ArrowUpRight,
  Activity,
  Database,
  Zap,
  CheckCircle2,
  AlertCircle,
  Save,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

import type {
  LucideIcon,
} from "lucide-react";

import type {
  WorkloadInput,
  WorkloadField,
  Provider,
  TaskType,
  QualityTier,
  AIInference,
} from "../../types/workload";

import {
  PROVIDER_OPTIONS,
  TASK_OPTIONS,
  QUALITY_OPTIONS,
} from "../../constants/workloadConstants";

import {
  workloadInputSchema,
} from "../../schemas/workloadSchema";

import ModelSelector from "./ModelSelector";
import { useModelCatalog } from "../../hooks/useModelCatalog";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadFormProps {
  initialValue: Partial<WorkloadInput>;
  initialInferences?: AIInference[];
  editing: boolean;
  aiMode: boolean;
  canAdd: boolean;

  onSubmit: (
    input: WorkloadInput,
    inferredFields: AIInference[]
  ) => boolean;

  onCancel: () => void;
}

type FieldErrors = Partial<
  Record<WorkloadField, string>
>;

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const inputClass =
  "min-h-12 w-full rounded-xl border border-border bg-background/80 px-4 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted/60 focus:border-primary/50 focus:ring-2 focus:ring-primary/10";

const providerLogos: Record<string, string> = {
  openai: "openai.svg",
  anthropic: "anthropic.svg",
  google: "gemini.svg",
  mistral: "mistral.svg",
  deepseek: "deepseek.svg",
  groq: "groq.svg",
};

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

/* ====================================================== */
/* SECTION HEADER                                         */
/* ====================================================== */

interface SectionHeaderProps {
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

const SectionHeader = ({
  number,
  icon: Icon,
  title,
  description,
}: SectionHeaderProps) => (
  <div className="mb-6 flex items-start gap-4">
    <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary shadow-[0_4px_0_#C2F5270D]">
      <Icon size={22} strokeWidth={1.6} />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-base font-semibold">
          {title}
        </h3>

        <span className="font-mono text-[10px] text-primary/60">
          / {number}
        </span>
      </div>

      <p className="mt-1.5 text-xs leading-relaxed text-muted">
        {description}
      </p>
    </div>
  </div>
);

/* ====================================================== */
/* FORM FIELD                                             */
/* ====================================================== */

interface FormFieldProps {
  label: string;
  htmlFor: string;
  error?: string;
  description?: string;
  inference?: AIInference;
  missing?: boolean;
  children: ReactNode;
}

const FormField = ({
  label,
  htmlFor,
  error,
  description,
  inference,
  missing,
  children,
}: FormFieldProps) => (
  <div className="min-w-0">
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
      <label
        htmlFor={htmlFor}
        className="text-xs font-medium text-foreground"
      >
        {label}
      </label>

      {inference ? (
        <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/20 bg-amber-400/5 px-2 py-1 font-mono text-[9px] text-amber-300">
          <Sparkles size={10} />

          AI INFERRED
        </span>
      ) : missing ? (
        <span className="rounded-md border border-border bg-background px-2 py-1 font-mono text-[9px] text-muted">
          REQUIRED
        </span>
      ) : null}
    </div>

    {children}

    {description && (
      <p className="mt-2 text-[11px] leading-relaxed text-muted">
        {description}
      </p>
    )}

    {inference && (
      <p className="mt-2 text-[11px] leading-relaxed text-amber-300">
        {inference.reason}
      </p>
    )}

    {error && (
      <p
        id={`${htmlFor}-error`}
        role="alert"
        className="mt-2 flex items-start gap-1.5 text-xs text-red-400"
      >
        <AlertCircle
          size={13}
          className="mt-0.5 shrink-0"
        />

        {error}
      </p>
    )}
  </div>
);

/* ====================================================== */
/* INTERACTIVE PROVIDER CARD                              */
/* ====================================================== */

interface ProviderCardProps {
  id: Provider;
  name: string;
  selected: boolean;
  onSelect: () => void;
}

const ProviderCard = ({
  id,
  name,
  selected,
  onSelect,
}: ProviderCardProps) => {
  const reduceMotion = useReducedMotion();

  const [imageFailed, setImageFailed] =
    useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 22,
  });

  const handlePointerMove = (
    event: PointerEvent<HTMLButtonElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x =
      (event.clientX - rect.left) / rect.width - 0.5;

    const y =
      (event.clientY - rect.top) / rect.height - 0.5;

    rotateX.set(-y * 12);
    rotateY.set(x * 12);
  };

  return (
    <div style={{ perspective: 800 }}>
      <motion.button
        type="button"
        aria-pressed={selected}
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          rotateX.set(0);
          rotateY.set(0);
        }}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
        }}
        whileTap={
          reduceMotion
            ? undefined
            : { scale: 0.97 }
        }
        className={`group relative isolate flex min-h-28 w-full flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border p-4 transition-colors ${
          selected
            ? "border-primary/50 bg-primary/5 shadow-[0_4px_0_#C2F52720,0_8px_25px_#C2F5270A]"
            : "border-border bg-background/70 hover:border-primary/25"
        }`}
      >
        {selected && (
          <CheckCircle2
            size={15}
            className="absolute top-3 right-3 text-primary"
          />
        )}

        <div
          className={`flex size-12 items-center justify-center rounded-xl border ${
            selected
              ? "border-primary/20 bg-primary/10"
              : "border-border bg-surface"
          }`}
        >
          {providerLogos[id] && !imageFailed ? (
            <img
              src={`${import.meta.env.BASE_URL}providers/${providerLogos[id]}`}
              alt=""
              width={26}
              height={26}
              onError={() => setImageFailed(true)}
              className="size-6 object-contain"
            />
          ) : (
            <Cpu
              size={24}
              className="text-primary"
            />
          )}
        </div>

        <span
          className={`text-center text-xs font-medium ${
            selected
              ? "text-primary"
              : "text-foreground"
          }`}
        >
          {name}
        </span>

        {selected && (
          <div
            aria-hidden="true"
            className="absolute inset-x-8 bottom-0 h-px bg-linear-to-r from-transparent via-primary to-transparent"
          />
        )}
      </motion.button>
    </div>
  );
};

/* ====================================================== */
/* PROVIDER SELECTOR                                      */
/* ====================================================== */

interface ProviderSelectorProps {
  value?: Provider;
  error?: string;
  inference?: AIInference;
  onChange: (provider: Provider) => void;
}

const ProviderSelector = ({
  value,
  error,
  inference,
  onChange,
}: ProviderSelectorProps) => (
  <fieldset className="min-w-0">
    <legend className="mb-3 text-xs font-medium">
      Select AI Provider
    </legend>

    {inference && (
      <div className="mb-3 rounded-lg border border-amber-400/20 bg-amber-400/5 p-3 text-xs text-amber-300">
        AI inferred: {inference.reason}
      </div>
    )}

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {PROVIDER_OPTIONS.map((provider) => (
        <ProviderCard
          key={provider.id}
          id={provider.id}
          name={provider.name}
          selected={value === provider.id}
          onSelect={() => onChange(provider.id)}
        />
      ))}
    </div>

    {error && (
      <p
        role="alert"
        className="mt-3 text-xs text-red-400"
      >
        {error}
      </p>
    )}
  </fieldset>
);

/* ====================================================== */
/* 3D USAGE METRIC INPUT                                  */
/* ====================================================== */

interface MetricInputProps {
  id: string;
  label: string;
  icon: LucideIcon;
  value?: number;
  min: number;
  max: number;
  error?: string;
  inference?: AIInference;
  missing?: boolean;
  onChange: (value: number | undefined) => void;
}

const MetricInput = ({
  id,
  label,
  icon: Icon,
  value,
  min,
  max,
  error,
  inference,
  missing,
  onChange,
}: MetricInputProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={
        reduceMotion
          ? undefined
          : { y: -3 }
      }
      className="relative isolate min-w-0 overflow-hidden rounded-2xl border border-border bg-background/60 p-4 shadow-[0_4px_0_#ffffff03]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-8 -right-8 size-24 rounded-full bg-primary/5 blur-2xl"
      />

      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex size-10 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
          <Icon size={19} strokeWidth={1.6} />
        </div>

        <span className="font-mono text-[9px] text-muted">
          METRIC
        </span>
      </div>

      <FormField
        label={label}
        htmlFor={id}
        error={error}
        inference={inference}
        missing={missing}
      >
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={1}
          value={value ?? ""}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` : undefined
          }
          placeholder="0"
          onChange={(event) => {
            const number =
              event.target.valueAsNumber;

            onChange(
              Number.isFinite(number)
                ? number
                : undefined
            );
          }}
          className="w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-3 font-mono text-lg font-semibold outline-none transition-colors focus:border-primary/40"
        />
      </FormField>
    </motion.div>
  );
};

/* ====================================================== */
/* INTERACTIVE PERCENTAGE SLIDER                          */
/* ====================================================== */

interface PercentageSliderProps {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  value?: number;
  error?: string;
  inference?: AIInference;
  missing?: boolean;
  onChange: (value: number | undefined) => void;
}

const PercentageSlider = ({
  id,
  label,
  description,
  icon: Icon,
  value,
  error,
  inference,
  missing,
  onChange,
}: PercentageSliderProps) => {
  const reduceMotion = useReducedMotion();

  const progress = Math.min(
    100,
    Math.max(0, value ?? 0)
  );

  return (
    <div className="rounded-2xl border border-border bg-background/60 p-5">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
          <Icon size={19} strokeWidth={1.7} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs leading-relaxed text-muted">
            {description}
          </p>
        </div>

        <div className="shrink-0 rounded-xl border border-primary/20 bg-primary/5 px-3 py-2">
          <span className="font-mono text-xl font-semibold text-primary">
            {value === undefined
              ? "—"
              : `${value}%`}
          </span>
        </div>
      </div>

      <FormField
        label={label}
        htmlFor={id}
        error={error}
        inference={inference}
        missing={missing}
      >
        <div className="relative flex h-8 items-center">
          {/* Decorative track */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 h-2 overflow-hidden rounded-full bg-white/5"
          >
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              className="h-full rounded-full bg-linear-to-r from-[#769B10] to-primary shadow-[0_0_12px_#C2F52740]"
            />
          </div>

          {/* Native accessible slider */}

          <input
            id={id}
            type="range"
            min={0}
            max={100}
            step={1}
            value={progress}
            aria-invalid={Boolean(error)}
            aria-describedby={
              error ? `${id}-error` : undefined
            }
            aria-valuetext={
              value === undefined
                ? "Not configured"
                : `${value} percent`
            }
            onChange={(event) =>
              onChange(Number(event.target.value))
            }
            className="tokenwise-range relative z-10 w-full cursor-pointer"
          />
        </div>

        <div className="mt-1 flex justify-between font-mono text-[10px] text-muted">
          {[0, 25, 50, 75, 100].map((tick) => (
            <span key={tick}>{tick}%</span>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {[0, 25, 50, 75, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={value === preset}
                onClick={() => onChange(preset)}
                className={`min-h-9 rounded-lg border px-3 font-mono text-[10px] transition-colors ${
                  value === preset
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-border bg-surface text-muted hover:text-foreground"
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>

          <input
            type="number"
            min={0}
            max={100}
            step={1}
            value={value ?? ""}
            placeholder="%"
            aria-label={`${label} exact percentage`}
            onChange={(event) => {
              const number =
                event.target.valueAsNumber;

              onChange(
                Number.isFinite(number)
                  ? number
                  : undefined
              );
            }}
            className="w-20 rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs outline-none focus:border-primary/40"
          />
        </div>
      </FormField>
    </div>
  );
};

/* ====================================================== */
/* LIVE TOKEN USAGE PREVIEW                               */
/* ====================================================== */

const TokenUsagePreview = ({
  form,
}: {
  form: Partial<WorkloadInput>;
}) => {
  const requests = form.monthlyRequests;
  const input = form.inputTokens;
  const output = form.outputTokens;

  const valid =
    typeof requests === "number" &&
    Number.isSafeInteger(requests) &&
    requests > 0 &&
    typeof input === "number" &&
    Number.isSafeInteger(input) &&
    input > 0 &&
    typeof output === "number" &&
    Number.isSafeInteger(output) &&
    output >= 0;

  const monthlyInput =
    valid ? requests * input : 0;

  const monthlyOutput =
    valid ? requests * output : 0;

  const total = monthlyInput + monthlyOutput;

  const safeTotal =
    valid && Number.isSafeInteger(total);

  const inputShare =
    safeTotal && total > 0
      ? (monthlyInput / total) * 100
      : 0;

  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-linear-to-br from-primary/5 via-background to-background p-5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-primary/10 blur-[65px]"
      />

      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Activity
            size={16}
            className="text-primary"
          />

          <span className="text-xs font-medium">
            Monthly Token Usage
          </span>
        </div>

        <span className="rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[9px] text-primary">
          LIVE PREVIEW
        </span>
      </div>

      <p className="relative mt-5 font-mono text-4xl font-semibold tracking-tighter text-primary">
        {safeTotal
          ? compactFormatter.format(total)
          : "—"}
      </p>

      <p className="mt-2 text-xs text-muted">
        Estimated total tokens per month
      </p>

      <div
        aria-hidden="true"
        className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-white/5"
      >
        {safeTotal && (
          <>
            <div
              style={{ width: `${inputShare}%` }}
              className="h-full bg-primary"
            />

            <div
              style={{
                width: `${100 - inputShare}%`,
              }}
              className="h-full bg-[#697E38]"
            />
          </>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] text-muted">
            <span className="size-2 rounded-full bg-primary" />

            Input Tokens
          </p>

          <p className="mt-2 font-mono text-sm font-semibold">
            {safeTotal
              ? compactFormatter.format(monthlyInput)
              : "—"}
          </p>
        </div>

        <div>
          <p className="flex items-center gap-2 text-[11px] text-muted">
            <span className="size-2 rounded-full bg-[#697E38]" />

            Output Tokens
          </p>

          <p className="mt-2 font-mono text-sm font-semibold">
            {safeTotal
              ? compactFormatter.format(monthlyOutput)
              : "—"}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN WORKLOAD FORM                                     */
/* ====================================================== */

const WorkloadForm = ({
  initialValue,
  initialInferences = [],
  editing,
  aiMode,
  canAdd,
  onSubmit,
  onCancel,
}: WorkloadFormProps) => {
  const reduceMotion = useReducedMotion();
  const catalog = useModelCatalog();

  const [form, setForm] =
    useState<Partial<WorkloadInput>>({
      ...initialValue,
    });

  const [inferredFields, setInferredFields] =
    useState<AIInference[]>(initialInferences);

  const [errors, setErrors] =
    useState<FieldErrors>({});

  const [formError, setFormError] =
    useState<string | null>(null);

  const getInference = (field: WorkloadField) =>
    inferredFields.find(
      (item) => item.field === field
    );

  const isMissing = (field: WorkloadField) =>
    aiMode && form[field] === undefined;

  /* Update individual fields */

  const updateField = <K extends WorkloadField,>(
    field: K,
    value: WorkloadInput[K] | undefined
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setInferredFields((previous) =>
      previous.filter(
        (item) => item.field !== field
      )
    );

    setErrors((previous) => {
      const next = { ...previous };

      delete next[field];

      return next;
    });

    setFormError(null);
  };

  /* Provider selection */

  const handleProviderChange = (
    provider: Provider
  ) => {
    if (form.provider === provider) return;

    setForm((previous) => ({
      ...previous,
      provider,
      modelId: undefined,
    }));

    setInferredFields((previous) =>
      previous.filter(
        ({ field }) =>
          field !== "provider" &&
          field !== "modelId"
      )
    );

    setErrors((previous) => {
      const next = { ...previous };

      delete next.provider;
      delete next.modelId;

      return next;
    });

    setFormError(null);
  };

  /* Validate workload */

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!editing && !canAdd) return;

    const validation =
      workloadInputSchema.safeParse(form);

    if (!validation.success) {
      const nextErrors: FieldErrors = {};

      validation.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (typeof field === "string") {
          nextErrors[field as WorkloadField] ??=
            issue.message;
        }
      });

      setErrors(nextErrors);

      setFormError(
        "Please review the highlighted fields before saving."
      );

      return;
    }

    if (!catalog.isReady) {
      setFormError(
        "The model catalog is not ready. Please load or retry it before saving."
      );
      return;
    }

    if (!catalog.getModel(validation.data.provider, validation.data.modelId)) {
      setErrors((previous) => ({
        ...previous,
        modelId: "Select a valid model from the selected provider's catalog.",
      }));
      setFormError(
        "Please select a model supported by the current catalog."
      );
      return;
    }

    if (onSubmit(validation.data, inferredFields)) {
      setErrors({});
      setFormError(null);
    }
  };

  return (
    <motion.form
      noValidate
      onSubmit={handleSubmit}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 8 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.35,
        ease,
      }}
      className="space-y-6"
    >
      {/* AI Review Banner */}

      {aiMode && (
        <div className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-5">
          <div
            aria-hidden="true"
            className="absolute -top-10 -right-10 size-32 rounded-full bg-primary/10 blur-3xl"
          />

          <div className="relative flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
              <Sparkles size={23} />
            </div>

            <div>
              <h3 className="text-sm font-semibold text-primary">
                AI-Assisted Configuration
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                Review the extracted information,
                complete missing fields and confirm
                AI-inferred values before analysis.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 01 — Workload Identity */}

      <section className="rounded-[24px] border border-border bg-surface/40 p-5 sm:p-6">
        <SectionHeader
          number="01"
          icon={Layers3}
          title="Workload Identity"
          description="Define your application and AI use case."
        />

        <div className="space-y-5">
          <FormField
            label="Workload Name"
            htmlFor="workload-name"
            error={errors.name}
            inference={getInference("name")}
            missing={isMissing("name")}
          >
            <input
              id="workload-name"
              type="text"
              maxLength={100}
              value={form.name ?? ""}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={
                errors.name
                  ? "workload-name-error"
                  : undefined
              }
              placeholder="e.g. Customer Support Assistant"
              onChange={(event) =>
                updateField("name", event.target.value)
              }
              className={inputClass}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              label="Task Type"
              htmlFor="workload-task"
              error={errors.taskType}
              inference={getInference("taskType")}
              missing={isMissing("taskType")}
            >
              <select
                id="workload-task"
                value={form.taskType ?? ""}
                aria-invalid={Boolean(errors.taskType)}
                aria-describedby={
                  errors.taskType
                    ? "workload-task-error"
                    : undefined
                }
                onChange={(event) =>
                  updateField(
                    "taskType",
                    event.target.value
                      ? (event.target.value as TaskType)
                      : undefined
                  )
                }
                className={inputClass}
              >
                <option value="">
                  Select task type
                </option>

                {TASK_OPTIONS.map((task) => (
                  <option
                    key={task.value}
                    value={task.value}
                  >
                    {task.label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Quality Requirement"
              htmlFor="workload-quality"
              error={errors.qualityTier}
              inference={getInference("qualityTier")}
              missing={isMissing("qualityTier")}
            >
              <select
                id="workload-quality"
                value={form.qualityTier ?? ""}
                aria-invalid={Boolean(errors.qualityTier)}
                aria-describedby={
                  errors.qualityTier
                    ? "workload-quality-error"
                    : undefined
                }
                onChange={(event) =>
                  updateField(
                    "qualityTier",
                    event.target.value
                      ? (event.target.value as QualityTier)
                      : undefined
                  )
                }
                className={inputClass}
              >
                <option value="">
                  Select quality
                </option>

                {QUALITY_OPTIONS.map((quality) => (
                  <option
                    key={quality.value}
                    value={quality.value}
                  >
                    {quality.label}
                  </option>
                ))}
              </select>
            </FormField>
          </div>
        </div>
      </section>

      {/* SECTION 02 — Provider & Model */}

      <section className="rounded-[24px] border border-border bg-surface/40 p-5 sm:p-6">
        <SectionHeader
          number="02"
          icon={Cpu}
          title="Provider & Model"
          description="Select your current AI infrastructure."
        />

        <div className="space-y-6">
          <ProviderSelector
            value={form.provider}
            error={errors.provider}
            inference={getInference("provider")}
            onChange={handleProviderChange}
          />

          <ModelSelector
            key={form.provider ?? "no-provider"}
            provider={form.provider}
            value={form.modelId}
            models={catalog.models}
            taskType={form.taskType}
            qualityTier={form.qualityTier}
            inference={getInference("modelId")}
            error={errors.modelId}
            loading={catalog.loading}
            catalogError={catalog.error}
            onChange={(id) =>
              updateField("modelId", id || undefined)
            }
            onRetry={catalog.reload}
          />

          {catalog.isReady && (
            <div
              role="status"
              className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-3 text-xs"
            >
              <CheckCircle2
                size={17}
                className="shrink-0 text-primary"
              />

              <div className="min-w-0 flex-1">
                <p className="font-medium text-primary">
                  Model catalog connected
                </p>
                <p className="mt-1 leading-relaxed text-muted">
                  {catalog.modelCount} models · {catalog.providerCount} providers
                  {catalog.catalogVersion && (
                    <> · Catalog {catalog.catalogVersion}</>
                  )}
                  {catalog.pricingVerifiedAt && (
                    <> · Pricing snapshot: {catalog.pricingVerifiedAt.slice(0, 10)}</>
                  )}
                </p>
              </div>
            </div>
          )}

          {catalog.isReady && catalog.warnings.length > 0 && (
            <ul className="space-y-1 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-xs leading-relaxed text-amber-300">
              {catalog.warnings.map((warning, index) => (
                <li key={`${index}-${warning}`}>{warning}</li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* SECTION 03 — Usage Metrics */}

      <section className="rounded-[24px] border border-border bg-surface/40 p-5 sm:p-6">
        <SectionHeader
          number="03"
          icon={Calculator}
          title="Usage Metrics"
          description="Configure your monthly AI consumption."
        />

        <div className="grid gap-3 sm:grid-cols-3">
          <MetricInput
            id="monthly-requests"
            label="Monthly Requests"
            icon={Activity}
            value={form.monthlyRequests}
            min={1}
            max={100_000_000}
            error={errors.monthlyRequests}
            inference={getInference("monthlyRequests")}
            missing={isMissing("monthlyRequests")}
            onChange={(value) =>
              updateField("monthlyRequests", value)
            }
          />

          <MetricInput
            id="input-tokens"
            label="Input Tokens / Request"
            icon={ArrowDownLeft}
            value={form.inputTokens}
            min={1}
            max={2_000_000}
            error={errors.inputTokens}
            inference={getInference("inputTokens")}
            missing={isMissing("inputTokens")}
            onChange={(value) =>
              updateField("inputTokens", value)
            }
          />

          <MetricInput
            id="output-tokens"
            label="Output Tokens / Request"
            icon={ArrowUpRight}
            value={form.outputTokens}
            min={0}
            max={2_000_000}
            error={errors.outputTokens}
            inference={getInference("outputTokens")}
            missing={isMissing("outputTokens")}
            onChange={(value) =>
              updateField("outputTokens", value)
            }
          />
        </div>

        <div className="mt-5">
          <TokenUsagePreview form={form} />
        </div>
      </section>

      {/* SECTION 04 — Optimization Opportunities */}

      <section className="rounded-[24px] border border-border bg-surface/40 p-5 sm:p-6">
        <SectionHeader
          number="04"
          icon={SlidersHorizontal}
          title="Optimization Opportunities"
          description="Identify potential caching and batch-processing opportunities."
        />

        <div className="space-y-4">
          <PercentageSlider
            id="repeated-prefix"
            label="Repeated Prompt Prefix"
            description="Input tokens belonging to reusable prompt prefixes."
            icon={Database}
            value={form.repeatedPrefixPercentage}
            error={errors.repeatedPrefixPercentage}
            inference={getInference(
              "repeatedPrefixPercentage"
            )}
            missing={isMissing(
              "repeatedPrefixPercentage"
            )}
            onChange={(value) =>
              updateField(
                "repeatedPrefixPercentage",
                value
              )
            }
          />

          <PercentageSlider
            id="batch-eligible"
            label="Batch Eligible Requests"
            description="Requests that can be processed asynchronously."
            icon={Layers3}
            value={form.batchEligiblePercentage}
            error={errors.batchEligiblePercentage}
            inference={getInference(
              "batchEligiblePercentage"
            )}
            missing={isMissing(
              "batchEligiblePercentage"
            )}
            onChange={(value) =>
              updateField(
                "batchEligiblePercentage",
                value
              )
            }
          />
        </div>
      </section>

      {/* AI Inference Confirmation */}

      {inferredFields.length > 0 && (
        <div className="rounded-2xl border border-amber-400/20 bg-amber-400/5 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle
              size={19}
              className="mt-0.5 shrink-0 text-amber-300"
            />

            <div>
              <h3 className="text-sm font-medium text-amber-300">
                {inferredFields.length} AI-inferred
                values
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-muted">
                Confirm these values only after
                reviewing their accuracy. Unconfirmed
                values remain marked when saved.
              </p>

              <button
                type="button"
                onClick={() => setInferredFields([])}
                className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg border border-amber-400/20 px-4 text-xs font-medium text-amber-300 transition-colors hover:bg-amber-400/10"
              >
                <CheckCircle2 size={15} />

                Confirm All Inferred Values
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Validation Error */}

      {formError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-300"
        >
          <AlertCircle
            size={17}
            className="shrink-0"
          />

          {formError}
        </div>
      )}

      {/* Final Action Panel */}

      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-background/60 p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent"
        />

        <div className="flex items-start gap-3">
          <ShieldCheck
            size={19}
            className="mt-0.5 shrink-0 text-primary"
          />

          <div>
            <h3 className="text-sm font-medium">
              {editing
                ? "Update your configuration"
                : "Ready to add your workload?"}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Your configuration will be validated
              before saving to your local workspace.
            </p>
          </div>
        </div>

        {!editing && !canAdd && (
          <p className="mt-4 text-xs text-amber-300">
            Workload limit reached. Remove an existing
            workload before adding another.
          </p>
        )}

        {!catalog.isReady && (
          <p className="mt-4 text-xs text-muted" role="status">
            {catalog.loading
              ? "Loading the model catalog before saving..."
              : "Load the model catalog successfully before saving your workload."}
          </p>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          {(editing || aiMode) && (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-12 rounded-xl border border-border px-5 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              Cancel
            </button>
          )}

          <motion.button
            type="submit"
            disabled={(!editing && !canAdd) || !catalog.isReady}
            whileTap={
              reduceMotion
                ? undefined
                : { scale: 0.98 }
            }
            className="group relative isolate inline-flex min-h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-primary bg-linear-to-b from-[#D5FF63] to-primary px-6 text-sm font-bold text-background shadow-[0_3px_0_#789B16,0_6px_25px_#C2F52720] transition-shadow hover:shadow-[0_3px_0_#789B16,0_6px_35px_#C2F52735] disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none sm:w-auto"
          >
            {editing ? (
              <Save size={17} />
            ) : (
              <Plus size={19} />
            )}

            {editing ? "Save Changes" : "Add Workload"}

            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
            />
          </motion.button>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-border pt-4">
          <Zap size={13} className="text-primary" />

          <span className="font-mono text-[10px] tracking-wide text-muted">
            Every token counts.
          </span>
        </div>
      </div>
    </motion.form>
  );
};

export default WorkloadForm;
