import {
  useMemo,
  useState,
  useId,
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
  Search,
  Cpu,
  Layers3,
  Zap,
  Database,
  CheckCircle2,
  ArrowUpRight,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  X,
  SlidersHorizontal,
  CircleDollarSign,
  Box,
  Gauge,
  Crown,
} from "lucide-react";

import type {
  ModelCatalogEntry,
  ModelTier,
  Provider,
  TaskType,
  QualityTier,
  AIInference,
} from "../../types/workload";

import {
  PROVIDER_OPTIONS,
  MODEL_TIER_OPTIONS,
} from "../../constants/workloadConstants";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface ModelSelectorProps {
  provider?: Provider;
  value?: string;
  models: ModelCatalogEntry[];

  taskType?: TaskType;
  qualityTier?: QualityTier;

  inference?: AIInference;
  error?: string;

  loading?: boolean;
  catalogError?: string | null;

  onChange: (modelId: string) => void;
  onRetry?: () => void;
}

type TierFilter = "all" | ModelTier;

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const tierConfig = {
  flagship: {
    icon: Crown,
    label: "Flagship",
    description: "Advanced capabilities",
    color: "text-violet-300",
    background: "bg-violet-400/5",
    border: "border-violet-400/20",
  },

  mid: {
    icon: Gauge,
    label: "Balanced",
    description: "Performance and efficiency",
    color: "text-primary",
    background: "bg-primary/5",
    border: "border-primary/20",
  },

  smallest: {
    icon: Zap,
    label: "Efficient",
    description: "Lower-cost workloads",
    color: "text-sky-300",
    background: "bg-sky-400/5",
    border: "border-sky-400/20",
  },
} as const;

const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 6,
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
});

const formatPrice = (price: number) =>
  priceFormatter.format(price);

const formatDate = (value: string) => {
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Unknown"
    : dateFormatter.format(date);
};

/* ====================================================== */
/* SAFE SOURCE URL                                        */
/* ====================================================== */

const getSourceUrl = (value: string) => {
  try {
    const url = new URL(value);

    return url.protocol === "https:"
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
};

/* ====================================================== */
/* PROVIDER LOGO                                          */
/* ====================================================== */

const ProviderLogo = ({
  provider,
}: {
  provider: Provider;
}) => {
  const [failed, setFailed] = useState(false);

  const information = PROVIDER_OPTIONS.find(
    (item) => item.id === provider
  );

  return (
    <div className="relative flex size-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-background shadow-[0_4px_0_#ffffff05]">
      {information?.logo && !failed ? (
        <img
          src={`${import.meta.env.BASE_URL}${information.logo}`}
          alt=""
          width={26}
          height={26}
          onError={() => setFailed(true)}
          className="size-6 object-contain"
        />
      ) : (
        <Cpu
          size={24}
          strokeWidth={1.5}
          className="text-primary"
        />
      )}
    </div>
  );
};

/* ====================================================== */
/* CAPABILITY BADGE                                       */
/* ====================================================== */

interface CapabilityBadgeProps {
  supported: boolean;
  label: string;
  icon: typeof Database;
}

const CapabilityBadge = ({
  supported,
  label,
  icon: Icon,
}: CapabilityBadgeProps) => (
  <span
    title={`${label}: ${
      supported ? "Supported" : "Not supported"
    }`}
    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-[10px] ${
      supported
        ? "border-primary/15 bg-primary/5 text-primary"
        : "border-border bg-background/60 text-muted"
    }`}
  >
    <Icon size={12} strokeWidth={1.7} />

    {label}: {supported ? "Yes" : "No"}
  </span>
);

/* ====================================================== */
/* PRICING METRIC                                         */
/* ====================================================== */

interface PricingMetricProps {
  label: string;
  price: number;
}

const PricingMetric = ({
  label,
  price,
}: PricingMetricProps) => (
  <div className="min-w-0 rounded-xl border border-border bg-background/60 p-3">
    <p className="font-mono text-[9px] tracking-wide text-muted uppercase">
      {label}
    </p>

    <p className="mt-2 break-all font-mono text-xl font-semibold tracking-tight text-foreground">
      {formatPrice(price)}
    </p>

    <p className="mt-1 text-[10px] text-muted">
      per 1M tokens
    </p>
  </div>
);

/* ====================================================== */
/* MODEL CARD                                             */
/* ====================================================== */

interface ModelCardProps {
  model: ModelCatalogEntry;
  selected: boolean;
  taskType?: TaskType;
  qualityTier?: QualityTier;
  onSelect: () => void;
}

const ModelCard = ({
  model,
  selected,
  taskType,
  qualityTier,
  onSelect,
}: ModelCardProps) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 24,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 24,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      250px circle at ${mouseX}px ${mouseY}px,
      #C2F52712,
      transparent 80%
    )
  `;

  const tier = tierConfig[model.tier];
  const TierIcon = tier.icon;

  const taskCompatible =
    !taskType ||
    model.supportedTasks.includes(taskType);

  const qualityCompatible =
    !qualityTier ||
    model.supportedQualityTiers.includes(qualityTier);

  const compatibilityKnown = Boolean(
    taskType && qualityTier
  );

  const compatible =
    taskCompatible && qualityCompatible;

  const pricingUrl = getSourceUrl(
    model.pricingSourceUrl
  );

  const qualityUrl = getSourceUrl(
    model.qualitySourceUrl
  );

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

    if (!rect.width || !rect.height) return;

    const x = Math.max(
      0,
      Math.min(rect.width, event.clientX - rect.left)
    );

    const y = Math.max(
      0,
      Math.min(rect.height, event.clientY - rect.top)
    );

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(-(y / rect.height - 0.5) * 8);
    rotateY.set((x / rect.width - 0.5) * 8);
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      className="min-w-0"
      style={{ perspective: 1000 }}
    >
      <motion.article
        layout={!reduceMotion}
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 10 }
        }
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.25,
          ease,
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
        }}
        className={`group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border transition-colors ${
          selected
            ? "border-primary/45 bg-primary/5 shadow-[0_4px_0_#C2F52718,0_10px_35px_#C2F52708]"
            : "border-border bg-background/70 hover:border-primary/20"
        }`}
      >
        {/* Interactive spotlight */}

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}

        {/* Selected top border */}

        {selected && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent"
          />
        )}

        {/* Card content */}

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {/* Model identity */}

          <div className="flex items-start gap-3">
            <ProviderLogo
              key={model.provider}
              provider={model.provider}
            />

            <div className="min-w-0 flex-1">
              <h4 className="break-words text-sm font-semibold text-foreground">
                {model.name}
              </h4>

              <p className="mt-1 break-all font-mono text-[10px] leading-relaxed text-muted">
                {model.id}
              </p>
            </div>

            {selected && (
              <CheckCircle2
                size={19}
                className="shrink-0 text-primary"
              />
            )}
          </div>

          {/* Tier */}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[10px] ${tier.color} ${tier.background} ${tier.border}`}
            >
              <TierIcon size={12} />

              {tier.label}
            </span>

            {!compatible ? (
              <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/20 bg-amber-400/5 px-2 py-1.5 text-[10px] text-amber-300">
                <AlertCircle size={12} />

                Review compatibility
              </span>
            ) : compatibilityKnown ? (
              <span className="inline-flex items-center gap-1 text-[10px] text-primary">
                <ShieldCheck size={13} />

                Catalog match
              </span>
            ) : null}
          </div>

          {/* Pricing */}

          <div className="mt-5 grid grid-cols-2 gap-2">
            <PricingMetric
              label="Input"
              price={model.pricing.inputPerMillion}
            />

            <PricingMetric
              label="Output"
              price={model.pricing.outputPerMillion}
            />
          </div>

          {/* Supported capabilities */}

          <div className="mt-4 flex flex-wrap gap-2">
            <CapabilityBadge
              icon={Database}
              label="Caching"
              supported={model.supportsPromptCaching}
            />

            <CapabilityBadge
              icon={Layers3}
              label="Batch"
              supported={model.supportsBatchProcessing}
            />
          </div>

          {/* Additional rates */}

          <div className="mt-4 space-y-2">
            {model.pricing.cachedInputPerMillion !==
              null && (
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="text-muted">
                  Cached input / 1M
                </span>

                <span className="font-mono text-primary">
                  {formatPrice(
                    model.pricing.cachedInputPerMillion
                  )}
                </span>
              </div>
            )}

            {model.pricing.batchInputPerMillion !==
              null && (
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="text-muted">
                  Batch input / 1M
                </span>

                <span className="font-mono text-foreground">
                  {formatPrice(
                    model.pricing.batchInputPerMillion
                  )}
                </span>
              </div>
            )}

            {model.pricing.batchOutputPerMillion !==
              null && (
              <div className="flex items-center justify-between gap-3 text-[11px]">
                <span className="text-muted">
                  Batch output / 1M
                </span>

                <span className="font-mono text-foreground">
                  {formatPrice(
                    model.pricing.batchOutputPerMillion
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Compatibility warning */}

          {!compatible && (
            <p className="mt-4 rounded-lg border border-amber-400/15 bg-amber-400/5 p-3 text-[11px] leading-relaxed text-amber-300">
              This model does not match every selected
              task or quality requirement in the catalog.
              You can still select it as your current model.
            </p>
          )}

          {/* Select model */}

          <div className="mt-auto pt-5">
            <motion.button
              type="button"
              aria-pressed={selected}
              aria-label={`Select ${model.name}`}
              onClick={onSelect}
              whileTap={
                reduceMotion
                  ? undefined
                  : { scale: 0.98 }
              }
              className={`flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition-colors ${
                selected
                  ? "border-primary bg-primary text-background shadow-[0_3px_0_#789B16]"
                  : "border-border bg-surface text-foreground hover:border-primary/30 hover:text-primary"
              }`}
            >
              {selected ? (
                <CheckCircle2 size={15} />
              ) : (
                <Box size={15} />
              )}

              {selected ? "Selected Model" : "Select Model"}
            </motion.button>
          </div>
        </div>

        {/* Pricing transparency */}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background/30 px-4 py-3">
          <span className="font-mono text-[9px] text-muted">
            Checked {formatDate(model.verifiedAt)}
          </span>

          <div className="flex flex-wrap gap-3">
            {pricingUrl && (
              <a
                href={pricingUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Pricing source for ${model.name}`}
                className="inline-flex items-center gap-1 text-[10px] text-muted transition-colors hover:text-primary"
              >
                Pricing

                <ArrowUpRight size={11} />
              </a>
            )}

            {qualityUrl && (
              <a
                href={qualityUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Quality source for ${model.name}`}
                className="inline-flex items-center gap-1 text-[10px] text-muted transition-colors hover:text-primary"
              >
                Quality

                <ArrowUpRight size={11} />
              </a>
            )}
          </div>
        </div>
      </motion.article>
    </div>
  );
};

/* ====================================================== */
/* LOADING STATE                                          */
/* ====================================================== */

const ModelSkeleton = () => (
  <div
    aria-hidden="true"
    className="rounded-2xl border border-border bg-background/60 p-5 motion-safe:animate-pulse"
  >
    <div className="flex items-center gap-3">
      <div className="size-12 rounded-xl bg-white/5" />

      <div className="flex-1 space-y-2">
        <div className="h-3 w-3/4 rounded bg-white/5" />

        <div className="h-2 w-1/2 rounded bg-white/5" />
      </div>
    </div>

    <div className="mt-5 h-6 w-24 rounded bg-white/5" />

    <div className="mt-5 grid grid-cols-2 gap-3">
      <div className="h-20 rounded-xl bg-white/5" />

      <div className="h-20 rounded-xl bg-white/5" />
    </div>

    <div className="mt-5 h-10 rounded-xl bg-white/5" />
  </div>
);

/* ====================================================== */
/* EMPTY / ERROR STATE                                    */
/* ====================================================== */

interface SelectorStateProps {
  icon: typeof Cpu;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

const SelectorState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}: SelectorStateProps) => (
  <div className="rounded-2xl border border-dashed border-border bg-background/40 px-5 py-10 text-center">
    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 text-primary">
      <Icon size={28} strokeWidth={1.4} />
    </div>

    <h4 className="mt-5 text-sm font-semibold">
      {title}
    </h4>

    <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-muted">
      {description}
    </p>

    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-primary/20 bg-primary/5 px-4 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <RefreshCw size={14} />

        {actionLabel}
      </button>
    )}
  </div>
);

/* ====================================================== */
/* MAIN MODEL SELECTOR                                    */
/* ====================================================== */

const ModelSelector = ({
  provider,
  value,
  models,
  taskType,
  qualityTier,
  inference,
  error,
  loading = false,
  catalogError = null,
  onChange,
  onRetry,
}: ModelSelectorProps) => {
  const reduceMotion = useReducedMotion();

  const searchId = useId();
  const errorId = useId();
  const headingId = useId();

  const [search, setSearch] = useState("");

  const [tier, setTier] =
    useState<TierFilter>("all");

  const providerInformation = PROVIDER_OPTIONS.find(
    (item) => item.id === provider
  );

  /* Provider-specific catalog */

  const providerModels = useMemo(
    () =>
      models.filter(
        (model) => model.provider === provider
      ),
    [models, provider]
  );

  /* Search and tier filtering */

  const filteredModels = useMemo(() => {
    const query = search.trim().toLowerCase();

    return providerModels.filter((model) => {
      const matchesTier =
        tier === "all" || model.tier === tier;

      const matchesSearch =
        !query ||
        model.name.toLowerCase().includes(query) ||
        model.id.toLowerCase().includes(query);

      return matchesTier && matchesSearch;
    });
  }, [providerModels, search, tier]);

  /* Current selection */

  const selectedModel = providerModels.find(
    (model) => model.id === value
  );

  const filters = [
    {
      value: "all" as const,
      label: "All Models",
    },

    ...MODEL_TIER_OPTIONS.map((option) => ({
      value: option.value,
      label: option.label,
    })),
  ];

  const resetFilters = () => {
    setSearch("");
    setTier("all");
  };

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={loading}
      aria-describedby={error ? errorId : undefined}
      className="min-w-0 space-y-5"
    >
      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
            <Cpu size={20} strokeWidth={1.6} />
          </div>

          <div>
            <h3
              id={headingId}
              className="font-display text-sm font-semibold"
            >
              Current AI Model
            </h3>

            <p className="mt-1 text-[11px] text-muted">
              {providerInformation
                ? `Explore ${providerInformation.name} models`
                : "Choose your current AI infrastructure"}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-md border border-primary/15 bg-primary/5 px-2.5 py-1.5 font-mono text-[9px] text-primary">
          <CircleDollarSign size={12} />

          USD / 1M TOKENS
        </span>
      </div>

      {/* AI inference */}

      {inference && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4">
          <Sparkles
            size={17}
            className="mt-0.5 shrink-0 text-amber-300"
          />

          <div>
            <p className="text-xs font-medium text-amber-300">
              AI-Inferred Model
            </p>

            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">
              {inference.reason}
            </p>
          </div>
        </div>
      )}

      {/* Provider not selected */}

      {!provider ? (
        <SelectorState
          icon={Cpu}
          title="Select an AI provider"
          description="Choose a provider above to explore its available models and pricing."
        />
      ) : loading ? (
        <>
          <div
            role="status"
            className="flex items-center gap-2 text-xs text-muted"
          >
            <LoaderCircle
              size={15}
              className="text-primary motion-safe:animate-spin"
            />

            Loading model catalog...
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <ModelSkeleton />
            <ModelSkeleton />
          </div>
        </>
      ) : catalogError ? (
        <div role="alert">
          <SelectorState
            icon={AlertCircle}
            title="Model catalog unavailable"
            description={catalogError}
            actionLabel={onRetry ? "Try Again" : undefined}
            onAction={onRetry}
          />
        </div>
      ) : (
        <>
          {/* Selected model summary */}

          <AnimatePresence initial={false}>
            {selectedModel && (
              <motion.div
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: -5 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.2,
                }}
                className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary/5 to-background p-4"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-12 -right-12 size-32 rounded-full bg-primary/10 blur-3xl"
                />

                <div className="relative flex items-center gap-3">
                  <ProviderLogo
                    key={selectedModel.provider}
                    provider={selectedModel.provider}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 font-mono text-[9px] tracking-wide text-primary">
                      <CheckCircle2 size={11} />

                      SELECTED MODEL
                    </p>

                    <h4 className="mt-1 break-words text-sm font-semibold">
                      {selectedModel.name}
                    </h4>

                    <p className="mt-1 break-all font-mono text-[10px] text-muted">
                      {selectedModel.id}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onChange("")}
                    aria-label="Clear selected model"
                    className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:text-foreground"
                  >
                    <X size={16} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Unknown model warning */}

          {value && !selectedModel && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4"
            >
              <AlertCircle
                size={17}
                className="shrink-0 text-amber-300"
              />

              <div className="min-w-0">
                <p className="text-xs font-medium text-amber-300">
                  Model not found in the catalog
                </p>

                <p className="mt-2 break-all font-mono text-[11px] text-muted">
                  {value}
                </p>

                <p className="mt-2 text-[11px] leading-relaxed text-muted">
                  Select a supported model before running
                  cost analysis.
                </p>
              </div>
            </div>
          )}

          {/* Search */}

          <div className="relative">
            <label
              htmlFor={searchId}
              className="sr-only"
            >
              Search AI models
            </label>

            <Search
              size={17}
              className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
            />

            <input
              id={searchId}
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search AI models..."
              className="min-h-12 w-full rounded-xl border border-border bg-background/70 pr-12 pl-11 text-xs text-foreground outline-none transition-colors placeholder:text-muted focus:border-primary/40 focus:ring-2 focus:ring-primary/10"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear model search"
                className="absolute top-1/2 right-3 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-foreground"
              >
                <X size={15} />
              </button>
            )}
          </div>

          {/* Tier filters */}

          <div
            role="group"
            aria-label="Filter by model tier"
            className="flex flex-wrap items-center gap-2"
          >
            <SlidersHorizontal
              size={15}
              className="mr-1 text-muted"
            />

            {filters.map((filter) => {
              const active = tier === filter.value;

              return (
                <button
                  key={filter.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTier(filter.value)}
                  className={`relative isolate min-h-9 overflow-hidden rounded-lg border px-3 text-[11px] font-medium transition-colors ${
                    active
                      ? "border-primary/25 text-primary"
                      : "border-border text-muted hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      aria-hidden="true"
                      layoutId={
                        reduceMotion
                          ? undefined
                          : `${headingId}-tier-filter`
                      }
                      className="pointer-events-none absolute inset-0 -z-10 rounded-lg bg-primary/10"
                    />
                  )}

                  {filter.label}
                </button>
              );
            })}
          </div>

          {/* Catalog status */}

          <div className="flex items-center justify-between gap-3">
            <p
              role="status"
              className="font-mono text-[10px] text-muted"
            >
              {filteredModels.length} OF{" "}
              {providerModels.length} MODELS
            </p>

            <span className="inline-flex items-center gap-1.5 text-[10px] text-muted">
              <ShieldCheck
                size={13}
                className="text-primary"
              />

              Source-linked pricing
            </span>
          </div>

          {/* Model grid */}

          {providerModels.length === 0 ? (
            <SelectorState
              icon={Database}
              title="No catalog entries available"
              description="Verified pricing entries for this provider have not been loaded yet."
              actionLabel={
                onRetry ? "Reload Catalog" : undefined
              }
              onAction={onRetry}
            />
          ) : filteredModels.length === 0 ? (
            <SelectorState
              icon={Search}
              title="No matching models"
              description="Try another model name or remove your tier filters."
              actionLabel="Clear Filters"
              onAction={resetFilters}
            />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <AnimatePresence initial={false}>
                {filteredModels.map((model) => (
                  <ModelCard
                    key={`${model.provider}-${model.id}`}
                    model={model}
                    selected={value === model.id}
                    taskType={taskType}
                    qualityTier={qualityTier}
                    onSelect={() => onChange(model.id)}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </>
      )}

      {/* Validation error */}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="flex items-start gap-2 text-xs text-red-400"
        >
          <AlertCircle
            size={15}
            className="shrink-0"
          />

          {error}
        </p>
      )}

      {/* Pricing transparency */}

      <div className="flex items-start gap-3 rounded-xl border border-border bg-background/40 p-4">
        <ShieldCheck
          size={17}
          className="mt-0.5 shrink-0 text-primary"
        />

        <p className="text-[11px] leading-relaxed text-muted">
          Prices are expressed in USD per million tokens
          using the catalog's recorded pricing sources.
          Actual charges may vary by context length,
          region, service tier and provider agreements.
          Model quality classifications are estimates,
          not performance guarantees.
        </p>
      </div>
    </section>
  );
};

export default ModelSelector;