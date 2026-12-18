import {
  useEffect,
  useMemo,
  useState,
  type PointerEvent,
  type ReactNode,
} from "react";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

import {
  ArrowUpRight,
  ArrowDownRight,
  Calculator,
  Zap,
  Activity,
  Layers3,
  Cpu,
  Coins,
  Info,
  RotateCcw,
  SlidersHorizontal,
  CheckCircle2,
  ChartNoAxesCombined,
} from "lucide-react";

import { Link } from "react-router-dom";

/* ---------------------------------- */
/* Illustrative Model Pricing          */
/* ---------------------------------- */

// Prices are illustrative USD rates per 1 million tokens.
// These are NOT verified provider prices.
// Production pricing will come from the backend catalog.

const modelTiers = [
  {
    id: "flagship",
    name: "Flagship",
    description: "High-performance model",
    inputPrice: 5,
    outputPrice: 15,
    icon: Layers3,
  },
  {
    id: "balanced",
    name: "Balanced",
    description: "Performance and efficiency",
    inputPrice: 2,
    outputPrice: 6,
    icon: Cpu,
  },
  {
    id: "efficient",
    name: "Efficient",
    description: "Cost-focused model",
    inputPrice: 0.5,
    outputPrice: 1.5,
    icon: Zap,
  },
] as const;

type ModelTier = (typeof modelTiers)[number]["id"];

const defaults = {
  requests: 100000,
  inputTokens: 2000,
  outputTokens: 500,
  currentTier: "flagship" as ModelTier,
  targetTier: "balanced" as ModelTier,
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormat = new Intl.NumberFormat("en-US");

const calculateCost = (
  requests: number,
  inputTokens: number,
  outputTokens: number,
  inputPrice: number,
  outputPrice: number,
) =>
  (requests * (inputTokens * inputPrice + outputTokens * outputPrice)) /
  1_000_000;

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------- */
/* Rolling number                     */
/* ---------------------------------- */

const RollingMoney = ({ value }: { value: number }) => {
  const reduceMotion = useReducedMotion();
  const amount = useMotionValue(value);
  const text = useTransform(amount, (v) => currency.format(v));

  useEffect(() => {
    const controls = animate(amount, value, {
      duration: reduceMotion ? 0 : 0.6,
      ease,
    });
    return () => controls.stop();
  }, [amount, value, reduceMotion]);

  return <motion.span className="tabular-nums">{text}</motion.span>;
};

/* ---------------------------------- */
/* Spinning 3D coin                   */
/* ---------------------------------- */

const Coin = ({ className, delay }: { className: string; delay: number }) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute hidden md:block ${className}`}
      style={{ perspective: 500 }}
    >
      <motion.div
        animate={
          reduceMotion ? undefined : { rotateY: 360, y: [0, -18, 0] }
        }
        transition={{
          rotateY: { duration: 5, repeat: Infinity, ease: "linear", delay },
          y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay },
        }}
        className="flex size-16 items-center justify-center rounded-full border-4 border-primary/70 bg-linear-to-br from-primary/40 to-background font-mono text-2xl font-bold text-primary shadow-[0_0_35px_#C2F52750,inset_0_0_14px_#C2F52780]"
      >
        $
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Slider                             */
/* ---------------------------------- */

interface SliderProps {
  id: string;
  label: string;
  description: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const WorkloadSlider = ({
  id,
  label,
  description,
  value,
  min,
  max,
  step,
  onChange,
}: SliderProps) => {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <label htmlFor={id} className="text-sm font-medium text-foreground">
            {label}
          </label>
          <p id={`${id}-description`} className="mt-1 text-xs text-muted">
            {description}
          </p>
        </div>

        <output
          htmlFor={id}
          className="shrink-0 rounded-lg border border-primary/25 bg-primary/10 px-3 py-1.5 font-mono text-sm font-semibold text-primary tabular-nums shadow-[0_3px_0_#00000080,0_0_18px_#C2F52720]"
        >
          {numberFormat.format(value)}
        </output>
      </div>

      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-describedby={`${id}-description`}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{
          background: `linear-gradient(to right, #C2F527 ${percentage}%, #27272A ${percentage}%)`,
        }}
        className="tw-cost-slider block h-2.5 w-full cursor-pointer appearance-none rounded-full shadow-[inset_0_2px_4px_#00000090]"
      />

      <div className="flex justify-between font-mono text-[10px] text-muted">
        <span>{numberFormat.format(min)}</span>
        <span>{numberFormat.format(max)}</span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 3D Tier Selector                   */
/* ---------------------------------- */

interface TierSelectorProps {
  label: string;
  value: ModelTier;
  onChange: (value: ModelTier) => void;
}

const TierSelector = ({ label, value, onChange }: TierSelectorProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium">{label}</legend>

      <div className="grid grid-cols-3 gap-3">
        {modelTiers.map((tier) => {
          const Icon = tier.icon;
          const isActive = value === tier.id;

          return (
            <motion.button
              key={tier.id}
              type="button"
              aria-pressed={isActive}
              title={tier.description}
              onClick={() => onChange(tier.id)}
              whileHover={
                reduceMotion ? undefined : { y: -5, rotateX: 12 }
              }
              whileTap={reduceMotion ? undefined : { y: 3 }}
              style={{ transformPerspective: 500 }}
              className={`group relative flex min-w-0 flex-col items-center gap-2 rounded-2xl border px-2 py-4 transition-colors duration-300 ${
                isActive
                  ? "border-primary/60 bg-linear-to-b from-primary/25 to-primary/5 text-primary shadow-[0_6px_0_color-mix(in_srgb,#C2F527_40%,black),0_14px_28px_#C2F52730]"
                  : "border-border bg-background/70 text-muted shadow-[0_6px_0_#00000080] hover:border-primary/30 hover:text-foreground"
              }`}
            >
              <motion.span
                animate={{ rotateY: isActive && !reduceMotion ? 360 : 0 }}
                transition={{ duration: 0.7, ease }}
              >
                <Icon size={22} strokeWidth={1.7} />
              </motion.span>

              <span className="text-[11px] font-semibold sm:text-xs">
                {tier.name}
              </span>

              <span className="font-mono text-[9px] opacity-70">
                ${tier.inputPrice} / ${tier.outputPrice}
              </span>

              {isActive && (
                <CheckCircle2 size={12} className="absolute top-2 right-2" />
              )}
            </motion.button>
          );
        })}
      </div>
    </fieldset>
  );
};

/* ---------------------------------- */
/* 3D Cost Tower                      */
/* ---------------------------------- */

interface TowerProps {
  label: string;
  amount: number;
  maximum: number;
  color: string;
}

const Tower = ({ label, amount, maximum, color }: TowerProps) => {
  const reduceMotion = useReducedMotion();
  const height = maximum > 0 ? Math.max((amount / maximum) * 100, 4) : 0;

  return (
    <div className="flex min-w-0 flex-col items-center gap-3">
      <div className="relative h-40 w-16 sm:w-20">
        {/* Floor shadow */}
        <span
          aria-hidden="true"
          className="absolute -bottom-2 left-2 h-4 w-full rounded-full bg-black/70 blur-md"
        />

        <motion.div
          aria-hidden="true"
          initial={reduceMotion ? false : { height: "0%" }}
          animate={{ height: `${height}%` }}
          transition={{ type: "spring", stiffness: 90, damping: 14 }}
          className="absolute bottom-0 left-0 w-full"
        >
          {/* Front */}
          <span className={`absolute inset-0 overflow-hidden ${color}`}>
            <span className="absolute inset-0 bg-linear-to-t from-black/40 to-white/15" />
            <span className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_10px,#00000030_10px_11px)]" />
          </span>
          {/* Side */}
          <span
            className={`absolute top-0 left-full h-full w-4 origin-left -skew-y-45 brightness-50 ${color}`}
          />
          {/* Top */}
          <span
            className={`absolute bottom-full left-0 h-4 w-full origin-bottom -skew-x-45 brightness-125 ${color}`}
          />
        </motion.div>
      </div>

      <div className="max-w-full text-center">
        <div className="font-mono text-xs font-semibold break-all sm:text-sm">
          <RollingMoney value={amount} />
        </div>
        <div className="mt-1 text-[10px] text-muted">{label}</div>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Savings ring                       */
/* ---------------------------------- */

const SavingsRing = ({
  percentage,
  isWarning,
}: {
  percentage: number;
  isWarning: boolean;
}) => {
  const reduceMotion = useReducedMotion();
  const fill = Math.min(Math.abs(percentage) / 100, 1);

  return (
    <div
      className={`relative size-28 shrink-0 ${
        isWarning ? "text-warning" : "text-primary"
      }`}
    >
      <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="#ffffff14" strokeWidth="9" />
        <motion.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          initial={reduceMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: fill, opacity: fill ? 1 : 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease }}
          className="drop-shadow-[0_0_6px_currentColor]"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center font-mono">
        {isWarning ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        <span className="text-base font-bold">
          {Math.abs(percentage).toFixed(1)}%
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Depth card                         */
/* ---------------------------------- */

const DepthCard = ({
  depth,
  className = "",
  children,
}: {
  depth: number;
  className?: string;
  children: ReactNode;
}) => (
  <div
    className={`rounded-2xl border border-white/10 bg-linear-to-br from-surface to-background p-5 shadow-[0_6px_0_#00000070,0_22px_45px_#00000080,inset_0_1px_0_#ffffff14] sm:p-6 ${className}`}
    style={{ transform: `translateZ(${depth}px)` }}
  >
    {children}
  </div>
);

/* ---------------------------------- */
/* Main Cost Preview                  */
/* ---------------------------------- */

const CostPreview = () => {
  const reduceMotion = useReducedMotion();

  const [requests, setRequests] = useState(defaults.requests);
  const [inputTokens, setInputTokens] = useState(defaults.inputTokens);
  const [outputTokens, setOutputTokens] = useState(defaults.outputTokens);
  const [currentTier, setCurrentTier] = useState<ModelTier>(defaults.currentTier);
  const [targetTier, setTargetTier] = useState<ModelTier>(defaults.targetTier);

  const results = useMemo(() => {
    const current = modelTiers.find((tier) => tier.id === currentTier)!;
    const target = modelTiers.find((tier) => tier.id === targetTier)!;

    const currentCost = calculateCost(
      requests,
      inputTokens,
      outputTokens,
      current.inputPrice,
      current.outputPrice,
    );
    const targetCost = calculateCost(
      requests,
      inputTokens,
      outputTokens,
      target.inputPrice,
      target.outputPrice,
    );

    const monthlySavings = currentCost - targetCost;

    return {
      currentCost,
      targetCost,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      savingsPercentage:
        currentCost > 0 ? (monthlySavings / currentCost) * 100 : 0,
      totalTokens: requests * (inputTokens + outputTokens),
    };
  }, [requests, inputTokens, outputTokens, currentTier, targetTier]);

  const hasSavings = results.monthlySavings > 0;
  const hasExtraCost = results.monthlySavings < 0;
  const maximum = Math.max(results.currentCost, results.targetCost);
  const tone = hasExtraCost ? "text-warning" : "text-primary";

  const resetCalculator = () => {
    setRequests(defaults.requests);
    setInputTokens(defaults.inputTokens);
    setOutputTokens(defaults.outputTokens);
    setCurrentTier(defaults.currentTier);
    setTargetTier(defaults.targetTier);
  };

  /* 3D tilt for the results side */

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(rotateX, { stiffness: 120, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 120, damping: 20 });

  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, #C2F52722, transparent 75%)`;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);
    rotateX.set(-(y / rect.height - 0.5) * 8);
    rotateY.set((x / rect.width - 0.5) * 12);
  };

  const resetPerspective = () => {
    rotateX.set(0);
    rotateY.set(0);
    mouseX.set(-400);
    mouseY.set(-400);
  };

  return (
    <section
      id="cost-preview"
      aria-labelledby="cost-preview-heading"
      className="relative isolate scroll-mt-28 overflow-hidden py-8 sm:pb-12"
    >
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          animate={reduceMotion ? undefined : { scale: [1, 1.25, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-[12%] h-100 w-3/4 rounded-full bg-primary/8 blur-[140px]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0f_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse,black,transparent_75%)]" />
      </div>

      <Coin className="top-16 left-[8%]" delay={0} />
      <Coin className="top-32 right-[9%]" delay={1.2} />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, rotateX: -60, y: 40 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
          style={{ transformPerspective: 900 }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 shadow-[0_4px_0_#00000060,0_0_28px_#C2F52725]">
            <Calculator size={14} className="text-primary" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
              Interactive Cost Simulator
            </span>
          </div>

          <h2
            id="cost-preview-heading"
            className="font-display text-4xl leading-tight font-bold tracking-tight sm:text-5xl lg:text-6xl"
          >
            <span className="block [text-shadow:0_3px_0_#00000090,0_14px_30px_#000000a0]">
              Small changes.
            </span>
            <span className="block text-primary [text-shadow:0_2px_0_#789b16,0_4px_0_#607c11,0_6px_0_#48600c,0_0_45px_#C2F52760]">
              Massive savings.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Adjust your workload and explore how different model tiers can
            impact your monthly AI expenses.
          </p>
        </motion.div>

        {/* Calculator */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, rotateX: 18, y: 60 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease }}
          style={{ transformPerspective: 1600 }}
          className="relative mt-10 sm:mt-12"
        >
          {/* Animated border light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-px overflow-hidden rounded-[29px]"
          >
            <motion.span
              animate={reduceMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
              style={{ x: "-50%", y: "-50%" }}
              className="absolute top-1/2 left-1/2 block aspect-square w-[180%] bg-[conic-gradient(transparent_0_20%,#C2F527_27%,transparent_34%_70%,#C2F527_77%,transparent_84%)]"
            />
          </div>

          <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-surface shadow-[0_10px_0_#00000060,0_40px_120px_#00000090]">
            {/* Top bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-background/50 px-5 py-4 sm:px-7">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_4px_0_#00000080]">
                  <ChartNoAxesCombined size={19} />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold sm:text-base">
                    TokenWise Simulator
                  </h3>
                  <p className="mt-0.5 font-mono text-[10px] text-muted">
                    INTERACTIVE PREVIEW
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 sm:flex">
                  <span className="relative flex size-1.5">
                    <span className="absolute size-full animate-ping rounded-full bg-primary motion-reduce:animate-none" />
                    <span className="relative size-1.5 rounded-full bg-primary" />
                  </span>
                  <span className="font-mono text-[10px] text-primary">
                    LIVE CALCULATION
                  </span>
                </span>

                <button
                  type="button"
                  onClick={resetCalculator}
                  className="group flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-xs text-muted shadow-[0_3px_0_#00000080] transition-all hover:border-primary/40 hover:text-primary active:translate-y-0.5"
                >
                  <RotateCcw
                    size={14}
                    className="transition-transform duration-500 group-hover:-rotate-180 motion-reduce:transform-none"
                  />
                  Reset
                </button>
              </div>
            </div>

            <div className="grid lg:grid-cols-[1fr_1.1fr]">
              {/* Left: controls (kept flat for easy use) */}
              <div className="min-w-0 border-b border-border p-5 sm:p-8 lg:border-r lg:border-b-0">
                <div className="mb-8 flex items-center gap-3">
                  <SlidersHorizontal size={20} className="text-primary" />
                  <h3 className="font-display text-xl font-semibold">
                    Configure workload
                  </h3>
                </div>

                <div className="space-y-8">
                  <WorkloadSlider
                    id="monthly-requests"
                    label="Monthly requests"
                    description="Total API calls per month"
                    value={requests}
                    min={1000}
                    max={1000000}
                    step={1000}
                    onChange={setRequests}
                  />
                  <WorkloadSlider
                    id="input-tokens"
                    label="Average input tokens"
                    description="Prompt and context per request"
                    value={inputTokens}
                    min={100}
                    max={10000}
                    step={100}
                    onChange={setInputTokens}
                  />
                  <WorkloadSlider
                    id="output-tokens"
                    label="Average output tokens"
                    description="Generated response per request"
                    value={outputTokens}
                    min={50}
                    max={5000}
                    step={50}
                    onChange={setOutputTokens}
                  />

                  <div className="h-px bg-border" />

                  <TierSelector
                    label="Current model tier"
                    value={currentTier}
                    onChange={setCurrentTier}
                  />
                  <TierSelector
                    label="Compare with model tier"
                    value={targetTier}
                    onChange={setTargetTier}
                  />

                  <p className="font-mono text-[10px] text-muted">
                    Card prices: input / output, per 1M tokens (illustrative)
                  </p>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-background/60 p-4 shadow-[inset_0_2px_10px_#00000070]">
                  <div className="flex items-center gap-3">
                    <Coins size={18} className="text-primary" />
                    <span className="text-xs text-muted">
                      Monthly token volume
                    </span>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums">
                    {numberFormat.format(results.totalTokens)}
                  </span>
                </div>
              </div>

              {/* Right: 3D results */}
              <div
                onPointerMove={handlePointerMove}
                onPointerLeave={resetPerspective}
                className="relative flex min-w-0 flex-col justify-center overflow-hidden bg-background/40 p-5 sm:p-8"
                style={{ perspective: 1200 }}
              >
                <motion.div
                  aria-hidden="true"
                  style={{ background: spotlight }}
                  className="pointer-events-none absolute inset-0"
                />

                <motion.div
                  style={{
                    rotateX: springX,
                    rotateY: springY,
                    transformStyle: "preserve-3d",
                  }}
                  className="relative space-y-5"
                >
                  {/* Savings hero card */}
                  <DepthCard depth={45} className="border-primary/30">
                    <div className="flex flex-wrap items-center justify-between gap-5">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
                          {hasExtraCost
                            ? "Additional monthly cost"
                            : "Estimated monthly savings"}
                        </span>

                        <div
                          className={`mt-3 font-mono text-[clamp(1.8rem,3.4vw,3.2rem)] font-bold tracking-[-0.06em] break-all [text-shadow:0_0_28px_currentColor] ${tone}`}
                        >
                          <RollingMoney
                            value={Math.abs(results.monthlySavings)}
                          />
                        </div>

                        <p className="mt-2 text-xs text-muted">
                          {hasExtraCost
                            ? "Higher monthly cost"
                            : hasSavings
                              ? "Potential cost reduction"
                              : "No cost difference"}
                        </p>
                      </div>

                      <SavingsRing
                        percentage={results.savingsPercentage}
                        isWarning={hasExtraCost}
                      />
                    </div>
                  </DepthCard>

                  {/* 3D towers */}
                  <DepthCard depth={25}>
                    <div className="mb-8 flex items-center justify-between gap-3">
                      <h4 className="font-display text-sm font-semibold">
                        Monthly cost comparison
                      </h4>
                      <Activity size={16} className="text-primary" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <Tower
                        label="Current spending"
                        amount={results.currentCost}
                        maximum={maximum}
                        color="bg-zinc-500"
                      />
                      <Tower
                        label="Compared spending"
                        amount={results.targetCost}
                        maximum={maximum}
                        color={hasExtraCost ? "bg-warning" : "bg-primary"}
                      />
                    </div>
                  </DepthCard>

                  {/* Annual: 12 month build-up */}
                  <DepthCard depth={35}>
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <span className="text-xs text-muted">
                          {hasExtraCost ? "Annual extra cost" : "Annual savings"}
                        </span>
                        <div
                          className={`mt-2 font-mono text-2xl font-semibold break-all ${tone}`}
                        >
                          <RollingMoney
                            value={Math.abs(results.annualSavings)}
                          />
                        </div>
                        <p className="mt-1 text-[10px] text-muted">
                          Cumulative over 12 months
                        </p>
                      </div>

                      <div
                        aria-hidden="true"
                        className={`flex h-14 min-w-36 flex-1 items-end gap-1 ${tone}`}
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <motion.span
                            key={i}
                            initial={reduceMotion ? false : { height: 0 }}
                            animate={{
                              height:
                                results.monthlySavings === 0
                                  ? "4%"
                                  : `${((i + 1) / 12) * 100}%`,
                            }}
                            transition={{ delay: reduceMotion ? 0 : i * 0.05 }}
                            className="flex-1 rounded-t-sm bg-current shadow-[2px_-2px_0_#00000080]"
                          />
                        ))}
                      </div>
                    </div>
                  </DepthCard>

                  {/* Result message */}
                  <div
                    aria-live="polite"
                    aria-atomic="true"
                    className={`flex items-start gap-3 rounded-xl border p-4 ${
                      hasExtraCost
                        ? "border-warning/20 bg-warning/5"
                        : "border-primary/20 bg-primary/5"
                    }`}
                    style={{ transform: "translateZ(15px)" }}
                  >
                    {hasSavings ? (
                      <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-primary" />
                    ) : (
                      <Info size={19} className={`mt-0.5 shrink-0 ${tone}`} />
                    )}

                    <div>
                      <p className="text-sm font-medium">
                        {hasExtraCost
                          ? "This model tier costs more."
                          : hasSavings
                            ? "Potential savings discovered."
                            : "No price difference found."}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted">
                        {hasExtraCost
                          ? "A more expensive model may offer additional capabilities. Compare quality requirements before switching."
                          : hasSavings
                            ? "A lower-cost model could reduce spending if it satisfies your workload's quality requirements."
                            : "Try another model tier or explore additional optimization strategies."}
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex flex-col gap-5 border-t border-border bg-background/50 px-5 py-5 sm:px-7 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex max-w-xl items-start gap-3">
                <Info size={16} className="mt-0.5 shrink-0 text-muted" />
                <p className="text-xs leading-relaxed text-muted">
                  This simulator uses illustrative model prices, not live
                  provider rates. Actual savings depend on model pricing,
                  workload characteristics and quality requirements.
                </p>
              </div>

              <Link
                to="/optimizer"
                className="group relative inline-flex min-h-12 shrink-0 items-center justify-center gap-3 overflow-hidden rounded-full bg-primary px-6 text-sm font-bold text-background shadow-[0_6px_0_#607c11,0_16px_40px_#C2F52745] transition-transform hover:-translate-y-1 active:translate-y-1"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
                />
                <Zap size={16} fill="currentColor" className="relative" />
                <span className="relative">Run Full Optimization</span>
                <ArrowUpRight
                  size={17}
                  className="relative transition-transform group-hover:rotate-45"
                />
              </Link>
            </div>
          </div>
        </motion.div>

        <div className="mt-9 flex items-center justify-center gap-2 text-center">
          <CheckCircle2 size={14} className="shrink-0 text-primary" />
          <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
            Transparent mathematics. No AI guesswork.
          </span>
        </div>
      </div>

      <style>{`
        .tw-cost-slider::-webkit-slider-thumb {
          appearance: none;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #fff, #C2F527 45%, #607c11);
          border: 2px solid #141417;
          box-shadow: 0 4px 8px #000a, 0 0 18px #C2F52770;
          cursor: grab;
          transition: transform 0.2s ease;
        }
        .tw-cost-slider::-webkit-slider-thumb:hover { transform: scale(1.2); }
        .tw-cost-slider::-webkit-slider-thumb:active { cursor: grabbing; }
        .tw-cost-slider::-moz-range-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: radial-gradient(circle at 35% 30%, #fff, #C2F527 45%, #607c11);
          border: 2px solid #141417;
          box-shadow: 0 4px 8px #000a, 0 0 18px #C2F52770;
          cursor: grab;
        }
        .tw-cost-slider:focus-visible {
          outline: 2px solid #C2F527;
          outline-offset: 6px;
        }
        @media (prefers-reduced-motion: reduce) {
          .tw-cost-slider::-webkit-slider-thumb { transition: none; }
        }
      `}</style>
    </section>
  );
};

export default CostPreview;