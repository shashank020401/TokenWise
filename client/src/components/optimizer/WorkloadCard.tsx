import {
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
  Cpu,
  Sparkles,
  Pencil,
  Copy,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Database,
  Layers3,
  ArrowDownLeft,
  ArrowUpRight,
  Activity,
  ChevronDown,
  ShieldCheck,
  CircleDollarSign,
  Zap,
  X,
  Clock3,
  type LucideIcon,
} from "lucide-react";

import type {
  Workload,
  ModelCatalogEntry,
  WorkloadField,
} from "../../types/workload";

import {
  PROVIDER_OPTIONS,
  TASK_OPTIONS,
  QUALITY_OPTIONS,
} from "../../constants/workloadConstants";



/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadCardProps {
  workload: Workload;
  models: ModelCatalogEntry[];

  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onConfirm: () => void;

  canDuplicate: boolean;
}

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const numberFormatter = new Intl.NumberFormat("en-US");

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 2,
});

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const fieldLabels: Record<WorkloadField, string> = {
  name: "Workload name",
  provider: "AI provider",
  modelId: "AI model",
  taskType: "Task type",
  qualityTier: "Quality requirement",
  monthlyRequests: "Monthly requests",
  inputTokens: "Input tokens",
  outputTokens: "Output tokens",
  repeatedPrefixPercentage: "Repeated prefix",
  batchEligiblePercentage: "Batch eligibility",
};

const formatCurrency = (value: number) => {
  if (value > 0 && value < 0.01) {
    return "< $0.01";
  }

  return currencyFormatter.format(value);
};

const formatDate = (value: string) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Unknown"
    : dateFormatter.format(date);
};

/* ====================================================== */
/* PROVIDER EMBLEM                                        */
/* ====================================================== */

const ProviderEmblem = ({
  workload,
}: {
  workload: Workload;
}) => {
  const [failed, setFailed] = useState(false);

  const provider = PROVIDER_OPTIONS.find(
    (item) => item.id === workload.provider
  );

  return (
    <div
      className="relative size-16 shrink-0"
      style={{ perspective: 600 }}
    >
      {/* Depth layer */}

      <div
        aria-hidden="true"
        className="absolute inset-x-1 top-2 bottom-0 rounded-2xl border border-primary/10 bg-primary/5"
      />

      {/* Main emblem */}

      <div className="absolute inset-0 bottom-1.5 flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-linear-to-br from-surface to-background shadow-[0_5px_0_#00000050]">
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
        />

        {provider?.logo && !failed ? (
          <img
            src={`${import.meta.env.BASE_URL}${provider.logo}`}
            alt=""
            width={30}
            height={30}
            onError={() => setFailed(true)}
            className="size-7 object-contain"
          />
        ) : (
          <Cpu
            size={29}
            strokeWidth={1.5}
            className="text-primary"
          />
        )}
      </div>

      {/* AI badge */}

      {workload.source === "ai" && (
        <div className="absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-lg border border-primary/30 bg-background text-primary">
          <Sparkles size={12} />
        </div>
      )}
    </div>
  );
};

/* ====================================================== */
/* ACTION BUTTON                                          */
/* ====================================================== */

interface ActionButtonProps {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  danger?: boolean;
  onClick: () => void;
}

const ActionButton = ({
  icon: Icon,
  label,
  disabled = false,
  danger = false,
  onClick,
}: ActionButtonProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      disabled={disabled}
      title={label}
      aria-label={label}
      onClick={onClick}
      whileTap={
        reduceMotion || disabled
          ? undefined
          : { scale: 0.94 }
      }
      className={`flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/60 text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-35 ${
        danger
          ? "hover:border-red-400/25 hover:bg-red-400/5 hover:text-red-400"
          : "hover:border-primary/25 hover:bg-primary/5 hover:text-primary"
      }`}
    >
      <Icon size={16} strokeWidth={1.7} />
    </motion.button>
  );
};

/* ====================================================== */
/* METRIC TILE                                            */
/* ====================================================== */

interface MetricTileProps {
  icon: LucideIcon;
  label: string;
  value: number;
  suffix?: string;
}

const MetricTile = ({
  icon: Icon,
  label,
  value,
  suffix,
}: MetricTileProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      whileHover={
        reduceMotion ? undefined : { y: -3 }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.2,
      }}
      className="relative min-w-0 overflow-hidden rounded-xl border border-border bg-background/60 p-3 sm:p-4"
    >
      <div className="flex items-center gap-2">
        <Icon
          size={14}
          strokeWidth={1.6}
          className="shrink-0 text-primary"
        />

        <span className="text-[10px] leading-relaxed text-muted">
          {label}
        </span>
      </div>

      <p
        title={numberFormatter.format(value)}
        className="mt-3 break-words font-mono text-lg font-semibold tracking-tight sm:text-xl"
      >
        {compactFormatter.format(value)}
      </p>

      {suffix && (
        <p className="mt-1 text-[9px] text-muted">
          {suffix}
        </p>
      )}
    </motion.div>
  );
};

/* ====================================================== */
/* OPPORTUNITY BAR                                        */
/* ====================================================== */

interface OpportunityBarProps {
  icon: LucideIcon;
  label: string;
  percentage: number;
  description: string;
}

const OpportunityBar = ({
  icon: Icon,
  label,
  percentage,
  description,
}: OpportunityBarProps) => {
  const reduceMotion = useReducedMotion();

  const safePercentage = Math.min(
    100,
    Math.max(0, percentage)
  );

  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon
            size={15}
            strokeWidth={1.7}
            className="text-primary"
          />

          <span className="text-xs font-medium">
            {label}
          </span>
        </div>

        <span className="font-mono text-sm font-semibold text-primary">
          {safePercentage}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safePercentage}
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/5"
      >
        <motion.div
          initial={
            reduceMotion ? false : { width: 0 }
          }
          animate={{
            width: `${safePercentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          className="h-full rounded-full bg-linear-to-r from-primary/40 to-primary"
        />
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted">
        {description}
      </p>
    </div>
  );
};

/* ====================================================== */
/* TOKEN DISTRIBUTION                                     */
/* ====================================================== */

const TokenDistribution = ({
  input,
  output,
}: {
  input: number;
  output: number;
}) => {
  const reduceMotion = useReducedMotion();

  const total = input + output;

  const inputPercentage =
    total > 0 ? (input / total) * 100 : 0;

  const outputPercentage =
    total > 0 ? (output / total) * 100 : 0;

  return (
    <div className="rounded-xl border border-border bg-background/50 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2 text-xs font-medium">
          <Activity
            size={15}
            className="text-primary"
          />

          Monthly Token Distribution
        </span>

        <span
          title={numberFormatter.format(total)}
          className="font-mono text-xs font-semibold"
        >
          {compactFormatter.format(total)}
        </span>
      </div>

      <div
        aria-label={`Input tokens ${inputPercentage.toFixed(
          1
        )}%, output tokens ${outputPercentage.toFixed(1)}%`}
        className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/5"
      >
        <motion.div
          initial={
            reduceMotion ? false : { width: 0 }
          }
          animate={{
            width: `${inputPercentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          className="h-full bg-primary"
        />

        <motion.div
          initial={
            reduceMotion ? false : { width: 0 }
          }
          animate={{
            width: `${outputPercentage}%`,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          className="h-full bg-primary/30"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] text-muted">
            <span className="size-2 rounded-full bg-primary" />

            Input Tokens
          </p>

          <p className="mt-2 font-mono text-xs font-semibold">
            {compactFormatter.format(input)}
          </p>
        </div>

        <div className="text-right">
          <p className="flex items-center justify-end gap-2 text-[10px] text-muted">
            <span className="size-2 rounded-full bg-primary/30" />

            Output Tokens
          </p>

          <p className="mt-2 font-mono text-xs font-semibold">
            {compactFormatter.format(output)}
          </p>
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* AI INFERENCE REVIEW                                    */
/* ====================================================== */

const InferenceReview = ({
  workload,
  onConfirm,
}: {
  workload: Workload;
  onConfirm: () => void;
}) => {
  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);

  if (workload.inferredFields.length === 0) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border border-amber-400/20 bg-amber-400/5">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
        className="flex w-full items-center gap-3 p-4 text-left"
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-amber-400/20 bg-amber-400/5 text-amber-300">
          <Sparkles size={17} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-amber-300">
            AI Values Require Review
          </p>

          <p className="mt-1 text-[10px] text-muted">
            {workload.inferredFields.length} unconfirmed{" "}
            {workload.inferredFields.length === 1
              ? "field"
              : "fields"}
          </p>
        </div>

        <motion.span
          animate={{ rotate: expanded ? 180 : 0 }}
          transition={{
            duration: reduceMotion ? 0 : 0.2,
          }}
          className="text-amber-300"
        >
          <ChevronDown size={17} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={
              reduceMotion
                ? false
                : { height: 0, opacity: 0 }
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
              ease,
            }}
            className="overflow-hidden"
          >
            <div className="space-y-3 border-t border-amber-400/10 p-4">
              {workload.inferredFields.map(
                (inference) => (
                  <div
                    key={inference.field}
                    className="rounded-lg border border-amber-400/10 bg-background/30 p-3"
                  >
                    <p className="text-xs font-medium">
                      {fieldLabels[inference.field]}
                    </p>

                    <p className="mt-2 break-words font-mono text-xs text-amber-300">
                      {String(workload[inference.field])}

                      {inference.field ===
                        "repeatedPrefixPercentage" ||
                      inference.field ===
                        "batchEligiblePercentage"
                        ? "%"
                        : ""}
                    </p>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted">
                      {inference.reason}
                    </p>
                  </div>
                )
              )}

              <button
                type="button"
                onClick={onConfirm}
                className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/10 px-4 text-xs font-semibold text-amber-300 transition-colors hover:bg-amber-400/15"
              >
                <CheckCircle2 size={15} />

                Confirm All AI Values
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* ====================================================== */
/* MAIN WORKLOAD CARD                                     */
/* ====================================================== */

const WorkloadCard = ({
  workload,
  models,
  onEdit,
  onDuplicate,
  onDelete,
  onConfirm,
  canDuplicate,
}: WorkloadCardProps) => {
  const reduceMotion = useReducedMotion();

  const [confirmDelete, setConfirmDelete] =
    useState(false);

  const [showDetails, setShowDetails] =
    useState(false);

  /* Interactive motion */

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 25,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 25,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      400px circle at ${mouseX}px ${mouseY}px,
      #C2F5270C,
      transparent 80%
    )
  `;

  /* Workload metadata */

  const provider = PROVIDER_OPTIONS.find(
    (item) => item.id === workload.provider
  );

  const task = TASK_OPTIONS.find(
    (item) => item.value === workload.taskType
  );

  const quality = QUALITY_OPTIONS.find(
    (item) => item.value === workload.qualityTier
  );

  const model = models.find(item =>
    item.provider === workload.provider && item.id === workload.modelId
  );

  /* Deterministic usage calculations */

  const monthlyInput =
    workload.monthlyRequests * workload.inputTokens;

  const monthlyOutput =
    workload.monthlyRequests * workload.outputTokens;

  const monthlyTotal =
    monthlyInput + monthlyOutput;

  /*
   * Baseline token cost only.
   * No optimization discounts are applied here.
   */

  const monthlyCost = model
    ? (
        monthlyInput * model.pricing.inputPerMillion +
        monthlyOutput * model.pricing.outputPerMillion
      ) / 1_000_000
    : null;

  const requiresReview =
    workload.inferredFields.length > 0;

  /* Pointer interactions */

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse" ||
      confirmDelete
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
      -(y / rect.height - 0.5) * 4
    );

    rotateY.set(
      (x / rect.width - 0.5) * 4
    );
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      layout={!reduceMotion}
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      exit={{
        opacity: 0,
        scale: reduceMotion ? 1 : 0.98,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.3,
        ease,
      }}
      style={{ perspective: 1200 }}
      className="min-w-0"
    >
      <motion.article
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
        }}
        className="group relative isolate min-w-0 overflow-hidden rounded-[24px] border border-border bg-linear-to-br from-surface to-background/90 shadow-[0_5px_0_#00000035,0_20px_50px_#00000020] transition-colors hover:border-primary/20"
      >
        {/* Interactive spotlight */}

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}

        {/* Top edge illumination */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent"
        />

        {/* Main content */}

        <div className="p-5 sm:p-6">
          {/* Header */}

          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <ProviderEmblem
                key={workload.provider}
                workload={workload}
              />

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[9px] tracking-widest text-primary uppercase">
                    {provider?.name ??
                      workload.provider}
                  </span>

                  <span
                    className={`size-1.5 rounded-full ${
                      requiresReview
                        ? "bg-amber-400"
                        : "bg-primary"
                    }`}
                  />
                </div>

                <h3 className="mt-1.5 break-words font-display text-lg font-semibold tracking-tight">
                  {workload.name}
                </h3>

                <p className="mt-1.5 break-all font-mono text-[10px] text-muted">
                  {model?.name ?? workload.modelId}
                </p>
              </div>
            </div>

            {/* Actions */}

            <div className="flex shrink-0 items-center gap-1.5">
              <ActionButton
                icon={Pencil}
                label={`Edit ${workload.name}`}
                onClick={onEdit}
              />

              <ActionButton
                icon={Copy}
                label={`Duplicate ${workload.name}`}
                disabled={!canDuplicate}
                onClick={onDuplicate}
              />

              <ActionButton
                icon={Trash2}
                label={`Delete ${workload.name}`}
                danger
                onClick={() => {
                  resetTilt();
                  setConfirmDelete(true);
                }}
              />
            </div>
          </div>

          {/* Workload badges */}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-border bg-background/60 px-2.5 py-1.5 text-[10px] text-muted">
              {task?.label ?? workload.taskType}
            </span>

            <span className="rounded-md border border-primary/15 bg-primary/5 px-2.5 py-1.5 text-[10px] text-primary">
              {quality?.label ?? workload.qualityTier}
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background/60 px-2.5 py-1.5 font-mono text-[9px] text-muted">
              {workload.source === "ai" ? (
                <Sparkles size={11} />
              ) : (
                <Cpu size={11} />
              )}

              {workload.source === "ai"
                ? "AI ASSISTED"
                : "MANUAL"}
            </span>

            {!requiresReview && (
              <span className="inline-flex items-center gap-1.5 text-[10px] text-primary">
                <ShieldCheck size={13} />

                No pending AI review
              </span>
            )}
          </div>

          {/* Cost overview */}

          <div className="relative isolate mt-5 overflow-hidden rounded-2xl border border-primary/15 bg-linear-to-br from-primary/5 to-background p-5">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-primary/10 blur-3xl"
            />

            <div className="relative flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-mono text-[10px] tracking-wider text-muted uppercase">
                  Estimated Monthly Cost
                </p>

                <p className="mt-3 break-words font-mono text-3xl font-semibold tracking-tighter text-primary sm:text-4xl">
                  {monthlyCost !== null
                    ? formatCurrency(monthlyCost)
                    : "—"}
                </p>

                <p className="mt-2 text-[10px] leading-relaxed text-muted">
                  {model
                    ? "Backend base-rate estimate; final pricing may vary"
                    : "Pricing unavailable for this model"}
                </p>
              </div>

              <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary shadow-[0_4px_0_#C2F52710]">
                <CircleDollarSign
                  size={25}
                  strokeWidth={1.5}
                />
              </div>
            </div>

            {monthlyCost !== null && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-primary/10 pt-3">
                <span className="text-[11px] text-muted">
                  Estimated annual cost
                </span>

                <span className="font-mono text-xs font-medium">
                  {formatCurrency(monthlyCost * 12)}
                </span>
              </div>
            )}
          </div>

          {/* Usage metrics */}

          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            <MetricTile
              icon={Activity}
              label="Requests"
              value={workload.monthlyRequests}
              suffix="per month"
            />

            <MetricTile
              icon={ArrowDownLeft}
              label="Input Tokens"
              value={workload.inputTokens}
              suffix="per request"
            />

            <MetricTile
              icon={ArrowUpRight}
              label="Output Tokens"
              value={workload.outputTokens}
              suffix="per request"
            />
          </div>

          {/* Token distribution */}

          <div className="mt-4">
            <TokenDistribution
              input={monthlyInput}
              output={monthlyOutput}
            />
          </div>

          {/* Expandable optimization details */}

          <button
            type="button"
            aria-expanded={showDetails}
            onClick={() =>
              setShowDetails((previous) => !previous)
            }
            className="mt-4 flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-4 text-left transition-colors hover:border-primary/20"
          >
            <span className="flex items-center gap-2.5 text-xs font-medium">
              <Zap
                size={16}
                className="text-primary"
              />

              Optimization Opportunities
            </span>

            <motion.span
              animate={{
                rotate: showDetails ? 180 : 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              className="text-muted"
            >
              <ChevronDown size={17} />
            </motion.span>
          </button>

          <AnimatePresence initial={false}>
            {showDetails && (
              <motion.div
                initial={
                  reduceMotion
                    ? false
                    : { height: 0, opacity: 0 }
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
                  duration: reduceMotion ? 0 : 0.3,
                  ease,
                }}
                className="overflow-hidden"
              >
                <div className="grid gap-3 pt-3 sm:grid-cols-2">
                  <OpportunityBar
                    icon={Database}
                    label="Repeated Prefix"
                    percentage={
                      workload.repeatedPrefixPercentage
                    }
                    description="Share of input tokens potentially eligible for prompt caching."
                  />

                  <OpportunityBar
                    icon={Layers3}
                    label="Batch Eligibility"
                    percentage={
                      workload.batchEligiblePercentage
                    }
                    description="Share of requests potentially eligible for asynchronous batch processing."
                  />
                </div>

                {model && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-1.5 text-[10px] ${
                        model.supportsPromptCaching
                          ? "border-primary/15 bg-primary/5 text-primary"
                          : "border-border text-muted"
                      }`}
                    >
                      Caching:{" "}
                      {model.supportsPromptCaching
                        ? "Supported"
                        : "Not recorded"}
                    </span>

                    <span
                      className={`rounded-md border px-2.5 py-1.5 text-[10px] ${
                        model.supportsBatchProcessing
                          ? "border-primary/15 bg-primary/5 text-primary"
                          : "border-border text-muted"
                      }`}
                    >
                      Batch:{" "}
                      {model.supportsBatchProcessing
                        ? "Supported"
                        : "Not recorded"}
                    </span>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* AI inference review */}

          {requiresReview && (
            <div className="mt-4">
              <InferenceReview
                workload={workload}
                onConfirm={onConfirm}
              />
            </div>
          )}

          {/* Delete confirmation */}

          <AnimatePresence initial={false}>
            {confirmDelete && (
              <motion.div
                role="group"
                aria-label="Confirm workload deletion"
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
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
                className="mt-4 rounded-xl border border-red-400/20 bg-red-400/5 p-4"
              >
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={18}
                    className="shrink-0 text-red-400"
                  />

                  <div>
                    <p className="text-xs font-semibold text-red-300">
                      Delete this workload?
                    </p>

                    <p className="mt-2 text-[11px] leading-relaxed text-muted">
                      This workload will be removed
                      from your saved configuration.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmDelete(false)
                    }
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs text-muted hover:text-foreground"
                  >
                    <X size={14} />

                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={onDelete}
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-400/20 bg-red-400/10 px-3 text-xs font-semibold text-red-300 hover:bg-red-400/20"
                  >
                    <Trash2 size={14} />

                    Delete
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Card footer */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-background/40 px-5 py-4 sm:px-6">
          <span className="flex items-center gap-2 text-[10px] text-muted">
            <Clock3 size={13} />

            Updated {formatDate(workload.updatedAt)}
          </span>

          <span className="flex items-center gap-2 font-mono text-[10px] text-muted">
            <span className="size-1.5 rounded-full bg-primary" />

            {compactFormatter.format(monthlyTotal)}{" "}
            TOKENS / MO
          </span>
        </div>
      </motion.article>
    </motion.div>
  );
};

export default WorkloadCard;
