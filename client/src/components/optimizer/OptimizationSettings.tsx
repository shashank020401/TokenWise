import {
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
  Cpu,
  Database,
  Layers3,
  GitBranch,
  Coins,
  Zap,
  RotateCcw,
  ChevronDown,
  ArrowUpRight,
  ShieldCheck,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  Activity,
  type LucideIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

import type {
  OptimizationSettings as Settings,
  Workload,
  ModelCatalogEntry,
} from "../../types/workload";



/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

type StrategyKey = keyof Settings;

interface OptimizationSettingsProps {
  settings: Settings;
  workloads: Workload[];
  models: ModelCatalogEntry[];
  onToggle: (strategy: StrategyKey) => void;
  onReset: () => void;
}

interface StrategyDefinition {
  key: StrategyKey;
  number: string;
  icon: LucideIcon;
  title: string;
  description: string;
  explanation: string;
  requirement: string;
  badge: string;
}

interface Eligibility {
  eligible: number;
  total: number;
  message: string;
}

/* ====================================================== */
/* STRATEGY CONFIGURATION                                 */
/* ====================================================== */

const STRATEGIES: StrategyDefinition[] = [
  {
    key: "modelSelection",
    number: "01",
    icon: Cpu,
    title: "Model Selection",
    description: "Find cost-efficient model alternatives",
    explanation:
      "Evaluate alternative AI models that satisfy the workload's task and quality requirements while reducing token costs.",
    requirement:
      "Alternative models must satisfy the catalog's task and quality classifications.",
    badge: "QUALITY AWARE",
  },

  {
    key: "promptCaching",
    number: "02",
    icon: Database,
    title: "Prompt Caching",
    description: "Reduce repeated input token costs",
    explanation:
      "Evaluate discounted cached-input pricing for repeated prompt prefixes instead of charging every repeated token at the standard input rate.",
    requirement:
      "Requires repeated input tokens and a model with supported caching rates. Actual cache eligibility and hit rates may vary.",
    badge: "TOKEN EFFICIENCY",
  },

  {
    key: "batchProcessing",
    number: "03",
    icon: Layers3,
    title: "Batch Processing",
    description: "Optimize asynchronous requests",
    explanation:
      "Evaluate discounted batch pricing for requests that do not require immediate responses.",
    requirement:
      "Requires batch-eligible requests and a model with recorded batch pricing.",
    badge: "ASYNC PROCESSING",
  },

  {
    key: "smartRouting",
    number: "04",
    icon: GitBranch,
    title: "Smart Routing",
    description: "Distribute requests across models",
    explanation:
      "Evaluate an assumed workload split across suitable models instead of processing every request through a single model.",
    requirement:
      "Requires compatible model alternatives. Routing percentages are simulation assumptions, not measured production traffic.",
    badge: "INTELLIGENT ROUTING",
  },

  {
    key: "committedCapacity",
    number: "05",
    icon: Coins,
    title: "Committed Capacity",
    description: "Simulate volume-based discounts",
    explanation:
      "Evaluate a hypothetical committed-capacity agreement using an assumed flat 20% discount.",
    requirement:
      "Actual provider contracts, minimum commitments and negotiated discounts may differ.",
    badge: "20% ASSUMPTION",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/* ====================================================== */
/* ELIGIBILITY CALCULATIONS                               */
/* ====================================================== */

const getEligibility = (
  strategy: StrategyKey,
  workloads: Workload[],
  models: ModelCatalogEntry[]
): Eligibility => {
  const total = workloads.length;

  if (total === 0) {
    return {
      eligible: 0,
      total: 0,
      message: "Add workloads to evaluate eligibility",
    };
  }

  if (models.length === 0 && (strategy === "promptCaching" || strategy === "batchProcessing")) {
    return { eligible: 0, total, message: "Catalog not ready; eligibility unknown" };
  }

  switch (strategy) {
    case "modelSelection": {
      return {
        eligible: total,
        total,
        message: "Candidate workloads for evaluation",
      };
    }

    case "promptCaching": {
      const eligible = workloads.filter((workload) => {
        const model = models.find(item =>
          item.provider === workload.provider && item.id === workload.modelId
        );

        return (
          workload.repeatedPrefixPercentage > 0 &&
          model?.supportsPromptCaching === true &&
          model.pricing.cachedInputPerMillion !== null
        );
      }).length;

      return {
        eligible,
        total,
        message: `${eligible} of ${total} workloads match current catalog conditions`,
      };
    }

    case "batchProcessing": {
      const eligible = workloads.filter((workload) => {
        const model = models.find(item =>
          item.provider === workload.provider && item.id === workload.modelId
        );

        return (
          workload.batchEligiblePercentage > 0 &&
          model?.supportsBatchProcessing === true &&
          model.pricing.batchInputPerMillion !== null &&
          model.pricing.batchOutputPerMillion !== null
        );
      }).length;

      return {
        eligible,
        total,
        message: `${eligible} of ${total} workloads match current catalog conditions`,
      };
    }

    case "smartRouting": {
      return {
        eligible: total,
        total,
        message: "Candidate workloads for routing evaluation",
      };
    }

    case "committedCapacity": {
      return {
        eligible: total,
        total,
        message: "Available for hypothetical simulation",
      };
    }
  }
};

/* ====================================================== */
/* 3D OPTIMIZATION CORE                                   */
/* ====================================================== */

const OptimizationCore = ({
  activeCount,
}: {
  activeCount: number;
}) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 140,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 140,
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

    rotateX.set(-y * 20);
    rotateY.set(x * 20);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      style={{ perspective: 900 }}
      className="relative isolate flex h-48 items-center justify-center overflow-hidden rounded-2xl border border-border bg-background/70"
    >
      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff05_1px,transparent_1px),linear-gradient(90deg,#ffffff05_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_85%)]"
      />

      {/* Ambient illumination */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute size-36 rounded-full bg-primary/10 blur-[55px]"
      />

      {/* Technical labels */}

      <div className="absolute top-4 left-4 font-mono text-[8px] tracking-widest text-muted">
        TW / OPT-05
      </div>

      <div className="absolute top-4 right-4 flex items-center gap-1.5 font-mono text-[8px] text-primary">
        <span className="size-1.5 rounded-full bg-primary" />

        CONFIGURED
      </div>

      {/* 3D processor */}

      <motion.div
        aria-hidden="true"
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="relative flex size-32 items-center justify-center"
      >
        {/* Outer orbit */}

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { rotate: 360 }
          }
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 rounded-full border border-dashed border-primary/20"
        >
          <span className="absolute top-0 left-1/2 size-2 rounded-full bg-primary shadow-[0_0_15px_#C2F527]" />
        </motion.div>

        {/* Inner orbit */}

        <motion.div
          animate={
            reduceMotion
              ? undefined
              : { rotate: -360 }
          }
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-3 rounded-full border border-primary/15"
        >
          <span className="absolute right-0 bottom-5 size-1.5 rounded-full bg-primary/70" />
        </motion.div>

        {/* Processor depth layers */}

        {[0, 1, 2].map((layer) => (
          <div
            key={layer}
            style={{
              transform: `translateZ(${
                layer * 5 - 15
              }px)`,
            }}
            className="absolute size-20 rotate-45 rounded-2xl border border-primary/15 bg-surface"
          />
        ))}

        {/* Main processor surface */}

        <div
          style={{
            transform:
              "translateZ(18px) rotate(45deg)",
          }}
          className="absolute flex size-20 items-center justify-center rounded-2xl border border-primary/35 bg-linear-to-br from-surface to-background shadow-[0_0_35px_#C2F52715]"
        >
          <div className="flex size-14 -rotate-45 items-center justify-center rounded-xl border border-primary/20 bg-primary/5">
            <Zap
              size={30}
              strokeWidth={1.5}
              className="text-primary drop-shadow-[0_0_10px_#C2F52760]"
            />
          </div>
        </div>
      </motion.div>

      {/* Active strategy indicators */}

      <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <motion.span
              key={index}
              animate={{
                opacity: index < activeCount ? 1 : 0.25,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.25,
              }}
              className={`h-1 w-4 rounded-full ${
                index < activeCount
                  ? "bg-primary"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>

        <span className="font-mono text-[9px] text-muted">
          {activeCount}/05 ACTIVE
        </span>
      </div>
    </div>
  );
};

/* ====================================================== */
/* INTERACTIVE SWITCH                                     */
/* ====================================================== */

interface StrategySwitchProps {
  active: boolean;
  label: string;
  onToggle: () => void;
}

const StrategySwitch = ({
  active,
  label,
  onToggle,
}: StrategySwitchProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      aria-label={`Enable ${label}`}
      onClick={onToggle}
      className="flex min-h-11 min-w-12 shrink-0 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span
        aria-hidden="true"
        className={`relative flex h-6 w-11 items-center rounded-full border p-0.5 transition-colors ${
          active
            ? "border-primary/50 bg-primary/15 shadow-[0_0_15px_#C2F52715]"
            : "border-border bg-background"
        }`}
      >
        <motion.span
          initial={false}
          animate={{
            x: active ? 19 : 0,
          }}
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 450,
                  damping: 28,
                }
          }
          className={`flex size-[18px] items-center justify-center rounded-full ${
            active
              ? "bg-primary text-background shadow-[0_0_8px_#C2F52740]"
              : "bg-muted/50 text-background"
          }`}
        >
          {active && (
            <CheckCircle2 size={12} strokeWidth={2} />
          )}
        </motion.span>
      </span>
    </button>
  );
};

/* ====================================================== */
/* STRATEGY CARD                                          */
/* ====================================================== */

interface StrategyCardProps {
  strategy: StrategyDefinition;
  active: boolean;
  eligibility: Eligibility;
  onToggle: () => void;
}

const StrategyCard = ({
  strategy,
  active,
  eligibility,
  onToggle,
}: StrategyCardProps) => {
  const reduceMotion = useReducedMotion();

  const [expanded, setExpanded] = useState(false);

  const detailsId = useId();

  const Icon = strategy.icon;

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const spotlight = useMotionTemplate`
    radial-gradient(
      180px circle at ${mouseX}px ${mouseY}px,
      #C2F5270C,
      transparent 80%
    )
  `;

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

  const noMatchingWorkloads =
    eligibility.total > 0 &&
    eligibility.eligible === 0;

  return (
    <motion.article
      onPointerMove={handlePointerMove}
      whileHover={
        reduceMotion ? undefined : { y: -2 }
      }
      transition={{
        duration: reduceMotion ? 0 : 0.2,
      }}
      className={`group relative isolate overflow-hidden rounded-xl border transition-colors ${
        active
          ? "border-primary/15 bg-primary/3 shadow-[0_3px_0_#C2F52705]"
          : "border-border bg-background/40"
      }`}
    >
      {/* Cursor spotlight */}

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
        />
      )}

      {/* Active indicator */}

      {active && (
        <div
          aria-hidden="true"
          className="absolute inset-y-3 left-0 w-0.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]"
        />
      )}

      <div className="p-3">
        {/* Strategy header */}

        <div className="flex items-center gap-3">
          <div
            className={`relative flex size-11 shrink-0 items-center justify-center rounded-xl border ${
              active
                ? "border-primary/20 bg-primary/5 text-primary shadow-[0_3px_0_#C2F52710]"
                : "border-border bg-surface text-muted"
            }`}
          >
            <Icon size={20} strokeWidth={1.6} />

            <span className="absolute -top-1 -right-1 rounded border border-border bg-background px-1 font-mono text-[8px] text-muted">
              {strategy.number}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h3 className="text-xs font-semibold">
              {strategy.title}
            </h3>

            <p className="mt-1 text-[10px] leading-relaxed text-muted">
              {strategy.description}
            </p>
          </div>

          <StrategySwitch
            active={active}
            label={strategy.title}
            onToggle={onToggle}
          />
        </div>

        {/* Eligibility and details */}

        <div className="mt-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[9px] ${
              noMatchingWorkloads
                ? "text-amber-300"
                : active && eligibility.total > 0
                  ? "text-primary"
                  : "text-muted"
            }`}
          >
            {noMatchingWorkloads ? (
              <AlertCircle
                size={12}
                className="shrink-0"
              />
            ) : (
              <Activity
                size={12}
                className="shrink-0"
              />
            )}

            {eligibility.message}
          </span>

          <button
            type="button"
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() =>
              setExpanded((previous) => !previous)
            }
            className="flex min-h-8 shrink-0 items-center gap-1 rounded-md px-1.5 text-[10px] text-muted transition-colors hover:text-primary"
          >
            Details

            <motion.span
              animate={{
                rotate: expanded ? 180 : 0,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
            >
              <ChevronDown size={13} />
            </motion.span>
          </button>
        </div>
      </div>

      {/* Expandable explanation */}

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            id={detailsId}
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
            <div className="space-y-3 border-t border-border bg-background/30 p-3">
              <span className="inline-flex rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[8px] tracking-wide text-primary">
                {strategy.badge}
              </span>

              <p className="text-[11px] leading-relaxed text-muted">
                {strategy.explanation}
              </p>

              <div className="flex items-start gap-2 rounded-lg border border-border bg-background/50 p-3">
                <ShieldCheck
                  size={14}
                  className="mt-0.5 shrink-0 text-primary"
                />

                <p className="text-[10px] leading-relaxed text-muted">
                  {strategy.requirement}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
};

/* ====================================================== */
/* STRATEGY ACTIVITY METER                                */
/* ====================================================== */

const StrategyActivity = ({
  activeCount,
}: {
  activeCount: number;
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <div className="rounded-xl border border-border bg-background/40 p-4">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[11px] font-medium">
          Active Strategies
        </span>

        <span className="font-mono text-sm font-semibold text-primary">
          {activeCount}
          <span className="text-muted">/5</span>
        </span>
      </div>

      <div
        role="meter"
        aria-label="Active optimization strategies"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={activeCount}
        className="mt-3 grid grid-cols-5 gap-1.5"
      >
        {Array.from({ length: 5 }).map((_, index) => (
          <motion.div
            key={index}
            initial={false}
            animate={{
              opacity: index < activeCount ? 1 : 0.3,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.3,
              delay: reduceMotion ? 0 : index * 0.04,
            }}
            className={`h-2 rounded-sm ${
              index < activeCount
                ? "bg-primary shadow-[0_0_8px_#C2F52725]"
                : "bg-muted/40"
            }`}
          />
        ))}
      </div>

      <p
        role="status"
        className="mt-3 text-[10px] leading-relaxed text-muted"
      >
        {activeCount === 0
          ? "Baseline cost analysis only. No optimization strategies enabled."
          : `${activeCount} optimization ${
              activeCount === 1 ? "strategy" : "strategies"
            } selected for evaluation.`}
      </p>
    </div>
  );
};

/* ====================================================== */
/* MAIN OPTIMIZATION SETTINGS                             */
/* ====================================================== */

const OptimizationSettings = ({
  settings,
  workloads,
  models,
  onToggle,
  onReset,
}: OptimizationSettingsProps) => {
  const reduceMotion = useReducedMotion();

  const activeCount = STRATEGIES.filter(
    (strategy) => settings[strategy.key]
  ).length;

  return (
    <motion.section
      aria-label="Optimization settings"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 12 }
      }
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.4,
        ease,
      }}
      className="relative isolate min-w-0 overflow-hidden rounded-[26px] border border-white/10 bg-surface/80 shadow-[0_15px_50px_#00000030]"
    >
      {/* Top illumination */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
      />

      {/* Header */}

      <div className="flex items-center gap-3 border-b border-border p-5">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary shadow-[0_3px_0_#C2F52710]">
          <SlidersHorizontal
            size={21}
            strokeWidth={1.6}
          />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="font-display text-sm font-semibold">
            Optimization Strategies
          </h2>

          <p className="mt-1 text-[10px] text-muted">
            Fine-tune your cost optimization
          </p>
        </div>

        <motion.button
          type="button"
          onClick={onReset}
          aria-label="Reset optimization strategies"
          title="Restore default strategies"
          whileTap={
            reduceMotion
              ? undefined
              : { rotate: -45 }
          }
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/40 text-muted transition-colors hover:border-primary/20 hover:text-primary"
        >
          <RotateCcw size={16} />
        </motion.button>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        {/* Interactive 3D core */}

        <OptimizationCore
          activeCount={activeCount}
        />

        {/* Activity meter */}

        <StrategyActivity
          activeCount={activeCount}
        />

        {/* Strategy cards */}

        <div className="space-y-3">
          {STRATEGIES.map((strategy) => (
            <StrategyCard
              key={strategy.key}
              strategy={strategy}
              active={settings[strategy.key]}
              eligibility={getEligibility(
                strategy.key,
                workloads,
                models
              )}
              onToggle={() =>
                onToggle(strategy.key)
              }
            />
          ))}
        </div>

        {/* Committed capacity disclosure */}

        <AnimatePresence initial={false}>
          {settings.committedCapacity && (
            <motion.div
              role="status"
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
              className="flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4"
            >
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0 text-amber-300"
              />

              <div>
                <p className="text-xs font-medium text-amber-300">
                  Simulation Assumption
                </p>

                <p className="mt-2 text-[10px] leading-relaxed text-muted">
                  Committed capacity uses an assumed
                  20% discount. This does not represent
                  a confirmed provider agreement.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Calculation transparency */}

        <div className="flex items-start gap-3 rounded-xl border border-border bg-background/50 p-4">
          <ShieldCheck
            size={17}
            className="mt-0.5 shrink-0 text-primary"
          />

          <div>
            <p className="text-xs font-medium">
              Transparent Optimization
            </p>

            <p className="mt-2 text-[10px] leading-relaxed text-muted">
              Enabled strategies are evaluated by the
              deterministic cost engine. Discounts must
              not be counted twice, and unsupported
              pricing combinations must be excluded.
            </p>
          </div>
        </div>

        {/* Methodology link */}

        <Link
          to="/methodology#calculations"
          className="group flex min-h-11 items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary/5 px-4 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
        >
          Explore Methodology

          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          />
        </Link>
      </div>
    </motion.section>
  );
};

export default OptimizationSettings;
