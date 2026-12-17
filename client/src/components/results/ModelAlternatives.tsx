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
  Layers3,
  ArrowUpRight,
  ArrowRight,
  TrendingDown,
  TrendingUp,
  Trophy,
  Medal,
  Award,
  Database,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  GitCompareArrows,
  Zap,
  Box,
  Minus,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import type {
  OptimizationReport,
  WorkloadResult,
  ModelAlternative,
} from "../../types/results";

import type {
  Provider,
  QualityTier,
} from "../../types/workload";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface ModelAlternativesProps {
  report: OptimizationReport;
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

const formatCurrency = (value: number) =>
  currencyFormatter.format(value);

const formatRate = (value: number) =>
  `$${value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 6,
  })}`;

const formatPercentage = (value: number) =>
  `${Number(value.toFixed(1))}%`;

const providerConfig: Record<
  Provider,
  {
    name: string;
    logo: string;
  }
> = {
  openai: {
    name: "OpenAI",
    logo: "openai.svg",
  },

  anthropic: {
    name: "Anthropic",
    logo: "anthropic.svg",
  },

  google: {
    name: "Google",
    logo: "gemini.svg",
  },

  mistral: {
    name: "Mistral AI",
    logo: "mistral.svg",
  },

  deepseek: {
    name: "DeepSeek",
    logo: "deepseek.svg",
  },

  groq: {
    name: "Groq",
    logo: "groq.svg",
  },
};

const rankConfig: Record<
  number,
  {
    label: string;
    color: string;
    icon: LucideIcon;
  }
> = {
  1: {
    label: "Top Ranked",
    color: "#EAB308",
    icon: Trophy,
  },

  2: {
    label: "Rank 02",
    color: "#CBD5E1",
    icon: Medal,
  },

  3: {
    label: "Rank 03",
    color: "#CD8B62",
    icon: Award,
  },
};

const tierLabels = {
  flagship: "Flagship",
  mid: "Balanced",
  smallest: "Efficient",
};

const qualityLabels: Record<QualityTier, string> = {
  high: "High",
  medium: "Balanced",
  low: "Basic",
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

  const config = providerConfig[provider];

  return (
    <div className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-background shadow-[0_4px_0_#ffffff05]">
      {failed ? (
        <Cpu
          size={26}
          strokeWidth={1.5}
          className="text-primary"
        />
      ) : (
        <img
          src={`${import.meta.env.BASE_URL}providers/${config.logo}`}
          alt=""
          onError={() => setFailed(true)}
          className="size-7 object-contain"
        />
      )}

      <span className="absolute -right-1 -bottom-1 size-3 rounded-full border-2 border-background bg-primary" />
    </div>
  );
};

/* ====================================================== */
/* 3D COMPARISON PROCESSOR                                */
/* ====================================================== */

const ComparisonProcessor = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative flex h-36 w-44 shrink-0 items-center justify-center"
      style={{ perspective: 800 }}
    >
      <div className="absolute size-28 rounded-full bg-primary/10 blur-3xl" />

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                rotate: 360,
              }
        }
        transition={{
          duration: 20,
          repeat: 1,
          ease: "linear",
        }}
        className="absolute size-32 rounded-full border border-dashed border-primary/20"
      >
        <span className="absolute top-0 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
      </motion.div>

      <motion.div
        whileHover={
          reduceMotion
            ? undefined
            : {
                rotateX: -15,
                rotateY: 20,
                y: -5,
              }
        }
        transition={{
          type: "spring",
          stiffness: 180,
          damping: 18,
        }}
        style={{
          transformStyle: "preserve-3d",
        }}
        className="relative size-24"
      >
        <div
          style={{
            transform: "translateZ(-24px)",
          }}
          className="absolute inset-0 translate-y-3 rounded-[25px] border border-primary/10 bg-background"
        />

        <div
          style={{
            transform: "translateZ(-12px)",
          }}
          className="absolute inset-0 translate-y-1.5 rounded-[25px] border border-primary/15 bg-surface"
        />

        <div className="absolute inset-0 flex items-center justify-center rounded-[25px] border border-primary/25 bg-linear-to-br from-primary/10 via-surface to-background shadow-[0_0_30px_#C2F52715]">
          <GitCompareArrows
            size={42}
            strokeWidth={1.4}
            className="text-primary"
          />

          <div className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />
        </div>
      </motion.div>

      <span className="absolute right-0 bottom-2 rounded-lg border border-primary/15 bg-background px-2.5 py-1.5 font-mono text-[8px] text-primary">
        MODEL MATCH
      </span>
    </div>
  );
};

/* ====================================================== */
/* RANK BADGE                                             */
/* ====================================================== */

const RankBadge = ({
  rank,
}: {
  rank: number;
}) => {
  const config = rankConfig[rank] ?? {
    label: `Rank ${rank}`,
    color: "#A1A1AA",
    icon: Award,
  };

  const Icon = config.icon;

  return (
    <div
      style={{
        color: config.color,
        borderColor: `${config.color}30`,
        backgroundColor: `${config.color}09`,
      }}
      className="inline-flex items-center gap-2 rounded-xl border px-3 py-2"
    >
      <Icon size={16} strokeWidth={1.7} />

      <span className="font-mono text-[10px] font-medium uppercase tracking-wider">
        {config.label}
      </span>
    </div>
  );
};

/* ====================================================== */
/* CAPABILITY INDICATOR                                   */
/* ====================================================== */

const CapabilityIndicator = ({
  label,
  supported,
  icon: Icon,
}: {
  label: string;
  supported: boolean;
  icon: LucideIcon;
}) => (
  <div
    className={`flex items-center justify-between gap-3 rounded-xl border p-3 ${
      supported
        ? "border-primary/10 bg-primary/[0.025]"
        : "border-border bg-background/40"
    }`}
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <Icon
        size={16}
        strokeWidth={1.6}
        className={
          supported ? "text-primary" : "text-muted"
        }
      />

      <span className="text-[11px] text-muted">
        {label}
      </span>
    </div>

    {supported ? (
      <CheckCircle2
        size={15}
        aria-label="Supported"
        className="shrink-0 text-primary"
      />
    ) : (
      <Minus
        size={15}
        aria-label="Not supported"
        className="shrink-0 text-muted"
      />
    )}
  </div>
);

/* ====================================================== */
/* QUALITY COMPATIBILITY                                  */
/* ====================================================== */

const QualityCompatibility = ({
  alternative,
}: {
  alternative: ModelAlternative;
}) => {
  const tiers: QualityTier[] = [
    "low",
    "medium",
    "high",
  ];

  return (
    <div className="rounded-2xl border border-border bg-background/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium">
          Quality Compatibility
        </span>

        {alternative.compatible ? (
          <CheckCircle2
            size={16}
            className="text-primary"
          />
        ) : (
          <AlertCircle
            size={16}
            className="text-amber-300"
          />
        )}
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        {tiers.map((tier) => {
          const supported =
            alternative.supportedQualityTiers.includes(
              tier
            );

          const required =
            alternative.requiredQualityTier === tier;

          return (
            <div
              key={tier}
              className={`rounded-lg border px-2 py-2.5 text-center ${
                supported
                  ? "border-primary/15 bg-primary/5 text-primary"
                  : "border-border bg-background text-muted"
              } ${required ? "ring-1 ring-primary/30" : ""}`}
            >
              <span className="block text-[10px]">
                {qualityLabels[tier]}
              </span>

              <span className="mt-1 block text-[9px]">
                {supported ? "Supported" : "Unavailable"}
              </span>

              {required && (
                <span className="mt-1 block font-mono text-[8px] uppercase">
                  Required
                </span>
              )}
            </div>
          );
        })}
      </div>

      <p className="mt-3 text-[10px] leading-relaxed text-muted">
        Required quality:{" "}
        <span className="text-foreground">
          {
            qualityLabels[
              alternative.requiredQualityTier
            ]
          }
        </span>
        . Compatibility is based on documented
        model-tier assumptions, not a workload benchmark.
      </p>
    </div>
  );
};

/* ====================================================== */
/* SAVINGS INDICATOR                                      */
/* ====================================================== */

const SavingsIndicator = ({
  alternative,
  currentCost,
}: {
  alternative: ModelAlternative;
  currentCost: number;
}) => {
  const reduceMotion = useReducedMotion();

  const negative = alternative.monthlySavings < 0;
  const positive = alternative.monthlySavings > 0;

  const TrendIcon = negative
    ? TrendingUp
    : positive
      ? TrendingDown
      : Minus;

  const maximum = Math.max(
    currentCost,
    alternative.estimatedMonthlyCost,
    0
  );

  const currentWidth =
    maximum > 0
      ? (currentCost / maximum) * 100
      : 0;

  const alternativeWidth =
    maximum > 0
      ? (
          alternative.estimatedMonthlyCost /
          maximum
        ) * 100
      : 0;

  return (
    <div
      className={`rounded-2xl border p-4 ${
        negative
          ? "border-amber-400/15 bg-amber-400/[0.035]"
          : "border-primary/15 bg-primary/[0.035]"
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[10px] text-muted">
            {negative
              ? "Estimated Cost Increase"
              : "Estimated Cost Reduction"}
          </p>

          <p
            className={`mt-2 font-display text-3xl font-semibold tracking-tight ${
              negative
                ? "text-amber-300"
                : "text-primary"
            }`}
          >
            {currentCost > 0
              ? formatPercentage(
                  Math.abs(
                    alternative.savingsPercentage
                  )
                )
              : "—"}
          </p>
        </div>

        <div
          className={`flex size-12 items-center justify-center rounded-xl border ${
            negative
              ? "border-amber-400/15 bg-amber-400/5 text-amber-300"
              : "border-primary/15 bg-primary/5 text-primary"
          }`}
        >
          <TrendIcon size={25} strokeWidth={1.5} />
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {[
          {
            label: "Current",
            value: currentCost,
            width: currentWidth,
            color: "#71717A",
          },

          {
            label: "Alternative",
            value: alternative.estimatedMonthlyCost,
            width: alternativeWidth,
            color: negative ? "#FBBF24" : "#C2F527",
          },
        ].map((item) => (
          <div key={item.label}>
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="text-muted">
                {item.label}
              </span>

              <span className="font-mono">
                {formatCurrency(item.value)}
              </span>
            </div>

            <div
              aria-hidden="true"
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/5"
            >
              <motion.div
                initial={
                  reduceMotion
                    ? false
                    : { width: 0 }
                }
                animate={{
                  width: `${item.width}%`,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.7,
                  ease,
                }}
                style={{
                  backgroundColor: item.color,
                }}
                className="h-full rounded-full"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ====================================================== */
/* INTERACTIVE 3D MODEL CARD                              */
/* ====================================================== */

const ModelAlternativeCard = ({
  alternative,
  workload,
  index,
}: {
  alternative: ModelAlternative;
  workload: WorkloadResult;
  index: number;
}) => {
  const reduceMotion = useReducedMotion();

  const [showDetails, setShowDetails] =
    useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(0, {
    stiffness: 150,
    damping: 22,
  });

  const rotateY = useSpring(0, {
    stiffness: 150,
    damping: 22,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      400px circle at ${mouseX}px ${mouseY}px,
      #C2F52712,
      transparent 75%
    )
  `;

  const isFirst = alternative.rank === 1;

  const negative =
    alternative.monthlySavings < 0;

  const model = alternative.model;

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

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(
      ((y - rect.height / 2) / rect.height) * -8
    );

    rotateY.set(
      ((x - rect.width / 2) / rect.width) * 8
    );
  };

  const resetTilt = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.article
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
        duration: reduceMotion ? 0 : 0.45,
        delay: reduceMotion ? 0 : index * 0.08,
        ease,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 1200,
      }}
      className={`group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[28px] border bg-linear-to-br from-surface to-background p-5 transition-colors sm:p-6 ${
        isFirst
          ? "border-primary/25 shadow-[0_5px_0_#C2F52708,0_0_50px_#C2F52706]"
          : "border-border shadow-[0_5px_0_#ffffff03] hover:border-primary/20"
      }`}
    >
      {/* Interactive lighting */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{
            background: spotlight,
          }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Metallic top reflection */}

      <div
        aria-hidden="true"
        className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
      />

      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-44 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(black,transparent)]"
      />

      {/* Rank */}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <RankBadge rank={alternative.rank} />

        {alternative.compatible && (
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-primary/10 bg-primary/5 px-2.5 py-1.5 text-[9px] text-primary">
            <ShieldCheck size={13} />

            Compatible
          </span>
        )}
      </div>

      {/* Model identity */}

      <div className="mt-6 flex items-center gap-4">
        <ProviderLogo
          key={model.provider}
          provider={model.provider}
        />

        <div className="min-w-0">
          <p className="text-[11px] text-muted">
            {providerConfig[model.provider].name}
          </p>

          <h3 className="mt-1 break-words font-display text-xl font-semibold tracking-tight">
            {model.name}
          </h3>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-[10px] text-muted">
          {tierLabels[model.tier]} Tier
        </span>

        {model.id === workload.currentModel.id &&
          model.provider === workload.currentModel.provider && (
            <span className="rounded-lg border border-border px-2.5 py-1.5 text-[10px] text-muted">
              Current Model
            </span>
          )}
      </div>

      {/* Monthly estimate */}

      <div className="mt-6 rounded-2xl border border-border bg-background/50 p-5">
        <p className="font-mono text-[9px] tracking-widest text-muted">
          ESTIMATED MONTHLY COST
        </p>

        <p className="mt-3 break-all font-display text-4xl font-semibold tracking-[-0.045em]">
          {formatCurrency(
            alternative.estimatedMonthlyCost
          )}
        </p>

        <p className="mt-2 text-[11px] text-muted">
          {formatCurrency(
            alternative.estimatedAnnualCost
          )}{" "}
          / year
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <p className="text-[10px] text-muted">
              Input / 1M Tokens
            </p>

            <p className="mt-2 font-mono text-sm">
              {formatRate(
                model.pricing.inputPerMillion
              )}
            </p>
          </div>

          <div>
            <p className="text-[10px] text-muted">
              Output / 1M Tokens
            </p>

            <p className="mt-2 font-mono text-sm">
              {formatRate(
                model.pricing.outputPerMillion
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Savings comparison */}

      <div className="mt-4">
        <SavingsIndicator
          alternative={alternative}
          currentCost={
            workload.savings.currentMonthlyCost
          }
        />
      </div>

      {/* Monthly and annual savings */}

      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          {
            label: negative
              ? "Monthly Increase"
              : "Monthly Savings",
            value: alternative.monthlySavings,
          },

          {
            label: negative
              ? "Annual Increase"
              : "Annual Savings",
            value: alternative.annualSavings,
          },
        ].map((item) => (
          <div
            key={item.label}
            className="min-w-0 rounded-xl border border-border bg-background/40 p-3.5"
          >
            <p className="text-[10px] text-muted">
              {item.label}
            </p>

            <p
              className={`mt-2 break-all font-display text-lg font-semibold ${
                negative
                  ? "text-amber-300"
                  : "text-primary"
              }`}
            >
              {formatCurrency(Math.abs(item.value))}
            </p>
          </div>
        ))}
      </div>

      {/* Quality compatibility */}

      <div className="mt-4">
        <QualityCompatibility
          alternative={alternative}
        />
      </div>

      {/* Model capabilities */}

      <div className="mt-4 space-y-2">
        <CapabilityIndicator
          label="Prompt Caching"
          supported={
            alternative.supportsPromptCaching
          }
          icon={Database}
        />

        <CapabilityIndicator
          label="Batch Processing"
          supported={
            alternative.supportsBatchProcessing
          }
          icon={Layers3}
        />
      </div>

      {/* Recommendation explanation */}

      <div className="mt-5 rounded-xl border border-primary/10 bg-primary/[0.025] p-4">
        <div className="flex items-center gap-2">
          <Sparkles
            size={15}
            className="text-primary"
          />

          <h4 className="text-xs font-semibold">
            Why This Model?
          </h4>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          {alternative.recommendationReason}
        </p>
      </div>

      {/* Expandable trade-offs */}

      <div className="mt-4">
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() =>
            setShowDetails((previous) => !previous)
          }
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-border bg-background/50 px-4 text-xs transition-colors hover:border-primary/20"
        >
          <span className="flex items-center gap-2">
            <AlertCircle
              size={15}
              className="text-primary"
            />

            Model Trade-offs
          </span>

          <motion.span
            animate={{
              rotate: showDetails ? 180 : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
            }}
          >
            <ChevronDown
              size={16}
              className="text-muted"
            />
          </motion.span>
        </button>

        <AnimatePresence initial={false}>
          {showDetails && (
            <motion.div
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
              <div className="mt-3 rounded-xl border border-border bg-background/40 p-4">
                {alternative.tradeOffs.length > 0 ? (
                  <ul className="space-y-3">
                    {alternative.tradeOffs.map(
                      (tradeOff, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-[11px] leading-relaxed text-muted"
                        >
                          <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-300" />

                          {tradeOff}
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-[11px] leading-relaxed text-muted">
                    No additional trade-offs were
                    documented in this report.
                    Validate performance before migration.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Source links */}

      <div className="mt-auto pt-5">
        <div className="grid grid-cols-2 gap-2 border-t border-border pt-4">
          <a
            href={model.pricingSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background text-[10px] text-muted transition-colors hover:border-primary/20 hover:text-primary"
          >
            Pricing

            <ArrowUpRight size={13} />
          </a>

          <a
            href={model.qualitySourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-border bg-background text-[10px] text-muted transition-colors hover:border-primary/20 hover:text-primary"
          >
            Quality Source

            <ArrowUpRight size={13} />
          </a>
        </div>
      </div>
    </motion.article>
  );
};

/* ====================================================== */
/* CURRENT MODEL BASELINE                                 */
/* ====================================================== */

const CurrentModelBaseline = ({
  workload,
}: {
  workload: WorkloadResult;
}) => (
  <div className="relative isolate overflow-hidden rounded-[24px] border border-border bg-linear-to-r from-surface to-background p-5 sm:p-6">
    <div
      aria-hidden="true"
      className="absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent"
    />

    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      {/* Current model */}

      <div className="flex min-w-0 items-center gap-4">
        <ProviderLogo
          key={workload.currentModel.provider}
          provider={workload.currentModel.provider}
        />

        <div className="min-w-0">
          <span className="font-mono text-[9px] tracking-widest text-muted">
            CURRENT MODEL / BASELINE
          </span>

          <h3 className="mt-2 break-words font-display text-xl font-semibold">
            {workload.currentModel.name}
          </h3>

          <p className="mt-1 text-xs text-muted">
            {workload.workload.name}
          </p>
        </div>
      </div>

      {/* Baseline metrics */}

      <div className="grid grid-cols-2 gap-3">
        <div className="min-w-0 rounded-xl border border-border bg-background/50 p-4">
          <p className="text-[10px] text-muted">
            Monthly Cost
          </p>

          <p className="mt-2 break-all font-display text-xl font-semibold">
            {formatCurrency(
              workload.savings.currentMonthlyCost
            )}
          </p>
        </div>

        <div className="min-w-0 rounded-xl border border-border bg-background/50 p-4">
          <p className="text-[10px] text-muted">
            Annual Cost
          </p>

          <p className="mt-2 break-all font-display text-xl font-semibold">
            {formatCurrency(
              workload.savings.currentAnnualCost
            )}
          </p>
        </div>
      </div>
    </div>
  </div>
);

/* ====================================================== */
/* COMPARISON TABLE                                       */
/* ====================================================== */

const ModelComparisonTable = ({
  workload,
  alternatives,
}: {
  workload: WorkloadResult;
  alternatives: ModelAlternative[];
}) => {
  const columns = [
    {
      id: "current",
      name: workload.currentModel.name,
      provider: workload.currentModel.provider,
      input: workload.currentModel.pricing.inputPerMillion,
      output: workload.currentModel.pricing.outputPerMillion,
      monthly: workload.savings.currentMonthlyCost,
      annual: workload.savings.currentAnnualCost,
      savings: 0,
      reduction: 0,
      current: true,
    },

    ...alternatives.map((alternative) => ({
      id: `${alternative.model.provider}:${alternative.model.id}`,
      name: alternative.model.name,
      provider: alternative.model.provider,
      input: alternative.model.pricing.inputPerMillion,
      output: alternative.model.pricing.outputPerMillion,
      monthly: alternative.estimatedMonthlyCost,
      annual: alternative.estimatedAnnualCost,
      savings: alternative.monthlySavings,
      reduction: alternative.savingsPercentage,
      current: false,
    })),
  ];

  const rows = [
    {
      label: "Input / 1M Tokens",
      render: (column: (typeof columns)[number]) =>
        formatRate(column.input),
    },

    {
      label: "Output / 1M Tokens",
      render: (column: (typeof columns)[number]) =>
        formatRate(column.output),
    },

    {
      label: "Monthly Cost",
      render: (column: (typeof columns)[number]) =>
        formatCurrency(column.monthly),
    },

    {
      label: "Annual Cost",
      render: (column: (typeof columns)[number]) =>
        formatCurrency(column.annual),
    },

    {
      label: "Monthly Savings",
      render: (column: (typeof columns)[number]) =>
        column.current
          ? "Baseline"
          : formatCurrency(column.savings),
    },

    {
      label: "Cost Reduction",
      render: (column: (typeof columns)[number]) =>
        column.current ||
        workload.savings.currentMonthlyCost === 0
          ? "—"
          : formatPercentage(column.reduction),
    },
  ];

  return (
    <section className="overflow-hidden rounded-[24px] border border-border bg-surface/60">
      <div className="flex items-center gap-3 border-b border-border p-5 sm:p-6">
        <div className="flex size-11 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
          <GitCompareArrows
            size={22}
            strokeWidth={1.5}
          />
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold">
            Side-by-Side Comparison
          </h3>

          <p className="mt-1 text-[11px] text-muted">
            Compare estimated model costs directly.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[680px] text-left text-xs">
          <caption className="sr-only">
            Model pricing and estimated cost comparison
            in USD
          </caption>

          <thead className="border-b border-border bg-background/50">
            <tr>
              <th
                scope="col"
                className="px-5 py-5 font-medium text-muted"
              >
                Comparison
              </th>

              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className="min-w-36 px-5 py-5"
                >
                  <span
                    className={`block text-xs ${
                      column.current
                        ? "text-foreground"
                        : "text-primary"
                    }`}
                  >
                    {column.name}
                  </span>

                  <span className="mt-1 block text-[10px] font-normal text-muted">
                    {column.current
                      ? "Current baseline"
                      : providerConfig[column.provider]
                          .name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-b border-border/70 transition-colors last:border-b-0 hover:bg-white/[0.02]"
              >
                <th
                  scope="row"
                  className="px-5 py-4 font-normal text-muted"
                >
                  {row.label}
                </th>

                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={`px-5 py-4 font-mono ${
                      !column.current &&
                      (
                        row.label === "Monthly Savings" ||
                        row.label === "Cost Reduction"
                      )
                        ? column.savings < 0
                          ? "text-amber-300"
                          : "text-primary"
                        : "text-foreground"
                    }`}
                  >
                    {row.render(column)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="border-t border-border px-5 py-4">
        <p className="text-[10px] leading-relaxed text-muted">
          Alternative model estimates represent separate
          scenarios. Their savings must not be added
          together or added to the report's optimized
          savings total.
        </p>
      </div>
    </section>
  );
};

/* ====================================================== */
/* EMPTY STATE                                            */
/* ====================================================== */

const EmptyAlternatives = () => (
  <div className="relative isolate flex min-h-64 flex-col items-center justify-center overflow-hidden rounded-[26px] border border-dashed border-border bg-surface/40 p-8 text-center">
    <div
      aria-hidden="true"
      className="absolute top-0 left-1/2 -z-10 size-56 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
    />

    <div className="flex size-16 items-center justify-center rounded-2xl border border-primary/15 bg-primary/5 text-primary">
      <Cpu size={30} strokeWidth={1.5} />
    </div>

    <h3 className="mt-5 font-display text-xl font-semibold">
      No Compatible Alternatives
    </h3>

    <p className="mt-3 max-w-md text-xs leading-relaxed text-muted">
      This report does not contain alternative models
      that satisfy the selected workload's compatibility
      requirements. Retaining the current model may be
      appropriate.
    </p>
  </div>
);

/* ====================================================== */
/* SECTION HEADER                                         */
/* ====================================================== */

const AlternativesHeader = () => (
  <div className="flex flex-wrap items-center justify-between gap-6">
    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
        <Cpu
          size={14}
          className="text-primary"
        />

        <span className="font-mono text-[9px] tracking-[0.15em] text-primary">
          MODEL INTELLIGENCE
        </span>
      </div>

      <h2
        id="model-alternatives-heading"
        className="mt-4 font-display text-3xl font-semibold leading-tight tracking-[-0.045em] sm:text-4xl"
      >
        Better models.

        <span className="text-primary">
          {" "}Smarter spending.
        </span>
      </h2>

      <p className="mt-3 max-w-2xl text-xs leading-relaxed text-muted sm:text-sm">
        Discover compatible AI models, compare
        infrastructure costs and evaluate alternatives
        against your workload's quality requirements.
      </p>
    </div>

    <div className="hidden sm:block">
      <ComparisonProcessor />
    </div>
  </div>
);

/* ====================================================== */
/* MAIN MODEL ALTERNATIVES                                */
/* ====================================================== */

const ModelAlternatives = ({
  report,
}: ModelAlternativesProps) => {
  const reduceMotion = useReducedMotion();

  const [selectedWorkloadId, setSelectedWorkloadId] =
    useState(
      report.workloads[0]?.id ?? ""
    );

  const [showComparison, setShowComparison] =
    useState(true);

  const selectedWorkload =
    report.workloads.find(
      (workload) =>
        workload.id === selectedWorkloadId
    ) ?? report.workloads[0];

  const alternatives = selectedWorkload
    ? selectedWorkload.alternatives
        .filter(
          (alternative) => alternative.compatible
        )
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 3)
    : [];

  const totalAlternatives = report.workloads.reduce(
    (total, workload) =>
      total +
      workload.alternatives.filter(
        (alternative) => alternative.compatible
      ).length,
    0
  );

  return (
    <section
      id="model-alternatives"
      aria-labelledby="model-alternatives-heading"
      className="relative min-w-0 space-y-6"
    >
      {/* Section header */}

      <AlternativesHeader />

      {/* Overview metrics */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {[
          {
            label: "Workloads Evaluated",
            value: report.workloads.length,
            icon: Layers3,
          },

          {
            label: "Compatible Alternatives",
            value: totalAlternatives,
            icon: Cpu,
          },

          {
            label: "Alternative Providers",
            value: new Set(
              report.workloads.flatMap(
                (workload) =>
                  workload.alternatives
                    .filter(
                      (alternative) =>
                        alternative.compatible
                    )
                    .map(
                      (alternative) =>
                        alternative.model.provider
                    )
              )
            ).size,
            icon: Box,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-border bg-surface/60 p-4 sm:gap-4"
            >
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary sm:size-12">
                <Icon
                  size={22}
                  strokeWidth={1.5}
                />
              </div>

              <div className="min-w-0">
                <p className="text-[10px] text-muted">
                  {item.label}
                </p>

                <p className="mt-1 font-display text-2xl font-semibold">
                  {String(item.value).padStart(2, "0")}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Workload selection toolbar */}

      {report.workloads.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-surface/60 p-4">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="hidden size-10 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary sm:flex">
              <Layers3 size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <label
                htmlFor="alternative-workload"
                className="text-[10px] text-muted"
              >
                Compare models for workload
              </label>

              <select
                id="alternative-workload"
                value={selectedWorkload?.id ?? ""}
                onChange={(event) =>
                  setSelectedWorkloadId(
                    event.target.value
                  )
                }
                className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-xs text-foreground outline-none focus:border-primary/40"
              >
                {report.workloads.map((workload) => (
                  <option
                    key={workload.id}
                    value={workload.id}
                  >
                    {workload.workload.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            aria-pressed={showComparison}
            disabled={alternatives.length === 0}
            onClick={() =>
              setShowComparison(
                (previous) => !previous
              )
            }
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-xs font-medium transition-colors disabled:opacity-40 ${
              showComparison
                ? "border-primary/20 bg-primary/5 text-primary"
                : "border-border bg-background text-muted"
            }`}
          >
            <GitCompareArrows size={16} />

            Comparison Table
          </button>
        </div>
      )}

      {/* Current model */}

      {selectedWorkload && (
        <CurrentModelBaseline
          workload={selectedWorkload}
        />
      )}

      {/* Ranked alternatives */}

      {selectedWorkload && alternatives.length > 0 ? (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Trophy
                size={17}
                className="text-primary"
              />

              <h3 className="font-display text-lg font-semibold">
                Top Model Alternatives
              </h3>
            </div>

            <span
              aria-live="polite"
              className="font-mono text-[10px] tracking-widest text-muted"
            >
              {alternatives.length} COMPATIBLE MODELS
            </span>
          </div>

          <motion.div
            key={selectedWorkload.id}
            initial={
              reduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
            }}
            className={`grid items-stretch gap-5 ${
              alternatives.length === 1
                ? "grid-cols-1"
                : alternatives.length === 2
                  ? "lg:grid-cols-2"
                  : "md:grid-cols-2 xl:grid-cols-3"
            }`}
          >
            {alternatives.map(
              (alternative, index) => (
                <ModelAlternativeCard
                  key={`${alternative.model.provider}:${alternative.model.id}`}
                  alternative={alternative}
                  workload={selectedWorkload}
                  index={index}
                />
              )
            )}
          </motion.div>

          {/* Side-by-side table */}

          <AnimatePresence initial={false}>
            {showComparison && (
              <motion.div
                key={`comparison-${selectedWorkload.id}`}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        height: 0,
                      }
                }
                animate={{
                  opacity: 1,
                  height: "auto",
                }}
                exit={{
                  opacity: 0,
                  height: 0,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.3,
                }}
                className="overflow-hidden"
              >
                <ModelComparisonTable
                  workload={selectedWorkload}
                  alternatives={alternatives}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <EmptyAlternatives />
      )}

      {/* Migration guidance */}

      <div className="relative isolate overflow-hidden rounded-[24px] border border-primary/10 bg-linear-to-r from-primary/[0.035] to-background p-5 sm:p-6">
        <div
          aria-hidden="true"
          className="absolute -top-20 -right-20 -z-10 size-48 rounded-full bg-primary/5 blur-3xl"
        />

        <div className="flex items-start gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary">
            <Zap size={23} strokeWidth={1.5} />
          </div>

          <div>
            <h3 className="font-display text-lg font-semibold">
              Optimize intelligently.
            </h3>

            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted">
              Lower pricing alone does not guarantee a
              better model. Evaluate output quality,
              latency, reliability and task-specific
              performance before migrating production
              workloads.
            </p>

            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-3">
              {[
                "Validate output quality",
                "Benchmark response latency",
                "Test before migration",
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
        </div>
      </div>

      {/* Transparency strip */}

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-background/50 px-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <ShieldCheck
            size={17}
            className="shrink-0 text-primary"
          />

          <span className="text-[11px] text-muted">
            Rankings and estimates are supplied by
            the deterministic optimization engine.
          </span>
        </div>

        <span className="flex items-center gap-2 font-mono text-[9px] tracking-widest text-muted">
          TOKENWISE / MODEL INTELLIGENCE

          <ArrowRight
            size={13}
            className="text-primary"
          />
        </span>
      </div>
    </section>
  );
};

export default ModelAlternatives;