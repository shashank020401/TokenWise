import { useRef, useState, type ChangeEvent, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calculator,
  CheckCircle2,
  Coins,
  Cpu,
  Database,
  GitBranch,
  Info,
  Layers3,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { Link } from "react-router-dom";

const PRIMARY = "#C2F527";
const card = "rounded-3xl border border-white/10 bg-[#11130f]/90 backdrop-blur";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#C2F527] px-6 py-3.5 text-sm font-semibold text-[#10120e] shadow-[0_0_40px_-8px_#C2F527] transition hover:bg-[#d5ff63] hover:shadow-[0_0_56px_-6px_#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const outline =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-[#C2F527]/60 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const money = (v: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(v);
const format = (v: number) =>
  new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(v);

const strategies = [
  {
    id: "model-selection",
    icon: Cpu,
    title: "Model selection",
    short: "Choose a suitable lower-cost model.",
    description:
      "Compare the model options in the pricing catalogue against the workload's task type and quality requirement before selecting an alternative.",
    formula: "I × new input rate + O × new output rate, divided by 1M",
    conditions: [
      "Compatible workload and quality tier",
      "Available input and output prices",
      "Evaluate quality and reliability before migration",
    ],
    limitation:
      "A smaller or cheaper model may not meet the accuracy, latency or reliability requirements of a specific workload.",
  },
  {
    id: "prompt-caching",
    icon: Database,
    title: "Prompt caching",
    short: "Reduce repeated input-token costs.",
    description:
      "Estimate cacheable input tokens using the repeated-prefix share and an assumed cache-hit rate. Apply the cache-read price only when the selected model supports the relevant caching mechanism.",
    formula: "Eligible repeated tokens × cache-hit rate",
    conditions: [
      "Provider and model support caching",
      "Known cached-token price",
      "Repeated prefixes and realistic cache-hit assumptions",
    ],
    limitation:
      "Cache writes, expiration, minimum lengths and provider-specific fees can change actual savings. Unsupported or unknown discounts must not be assumed.",
  },
  {
    id: "batch-processing",
    icon: Layers3,
    title: "Batch processing",
    short: "Use lower rates for eligible asynchronous work.",
    description:
      "Split eligible asynchronous requests from interactive requests. Apply batch input and output prices only to the batch-processed portion.",
    formula: "Standard token cost + eligible batch token cost",
    conditions: [
      "Supported batch API and model",
      "Workloads tolerate asynchronous processing",
      "Known batch rates and eligible request share",
    ],
    limitation:
      "Batch processing can introduce longer turnaround times and is unsuitable for workloads that require immediate responses.",
  },
  {
    id: "smart-routing",
    icon: GitBranch,
    title: "Smart routing",
    short: "Route suitable work to compatible alternatives.",
    description:
      "Estimate the cost of distributing eligible requests across compatible models. Use weighted token costs rather than assuming every request can be moved to the least expensive option.",
    formula: "Σ (traffic share × destination model cost)",
    conditions: [
      "Traffic shares sum to 100%",
      "Each routing destination meets workload constraints",
      "Routing assumptions are disclosed",
    ],
    limitation:
      "Misrouting, retries, fallback requests and orchestration overhead can reduce savings. Production evaluation is required.",
  },
  {
    id: "committed-capacity",
    icon: Coins,
    title: "Committed capacity",
    short: "Evaluate hypothetical negotiated discounts.",
    description:
      "Apply a clearly labelled hypothetical discount to eligible remaining costs only when this strategy is enabled. No actual provider offer is implied.",
    formula: "Eligible remaining cost × assumed discount",
    conditions: [
      "Explicitly enabled scenario",
      "Discount is applied only to eligible costs",
      "Commitment and utilization risks are considered",
    ],
    limitation:
      "Actual contracts vary by provider, usage, region and term. Unused commitments can make the effective cost higher.",
  },
] as const;

type Inputs = { requests: number; input: number; output: number };
const DEFAULT_INPUTS: Inputs = { requests: 100_000, input: 2_000, output: 500 };

const calculate = (
  requests: number,
  input: number,
  output: number,
  inputRate: number,
  outputRate: number,
) =>
  (requests * input * inputRate + requests * output * outputRate) / 1_000_000;

/* ---------- 3D helpers ---------- */

const CSS = `
@keyframes tw-orbit { from { transform: rotateY(0deg); } to { transform: rotateY(360deg); } }
@keyframes tw-float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes tw-grid { from { background-position: 0 0; } to { background-position: 0 64px; } }
@keyframes tw-pulse { 0%,100% { opacity:.35; } 50% { opacity:.9; } }
.tw-orbit { animation: tw-orbit 26s linear infinite; }
.tw-float { animation: tw-float 5s ease-in-out infinite; }
.tw-grid { animation: tw-grid 3s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .tw-orbit, .tw-float, .tw-grid { animation: none !important; }
}
`;

/** Card that tilts toward the pointer and carries a moving glare. */
function TiltCard({
  children,
  className = "",
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 16 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 16 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(194,245,39,0.16), transparent 55%)`;
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <div style={{ perspective: 900 }}>
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className={`relative ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glare }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
        <div style={{ transform: "translateZ(28px)" }} className="relative">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/** A solid 3D column built from five CSS planes. */
function Bar3D({ h, color }: { h: number; color: string }) {
  const S = 92;
  const face = "absolute inset-0";
  return (
    <div style={{ width: S, height: 230, transformStyle: "preserve-3d" }} className="relative">
      <motion.div
        initial={false}
        animate={{ height: h }}
        transition={{ type: "spring", stiffness: 110, damping: 16 }}
        className="absolute bottom-0 left-0"
        style={{ width: S, transformStyle: "preserve-3d" }}
      >
        <div className={face} style={{ background: color, transform: `translateZ(${S / 2}px)` }} />
        <div className={face} style={{ background: color, filter: "brightness(.45)", transform: `rotateY(180deg) translateZ(${S / 2}px)` }} />
        <div className={face} style={{ background: color, filter: "brightness(.6)", transform: `rotateY(-90deg) translateZ(${S / 2}px)` }} />
        <div className={face} style={{ background: color, filter: "brightness(.8)", transform: `rotateY(90deg) translateZ(${S / 2}px)` }} />
        <div
          className="absolute left-0 w-full"
          style={{
            top: -S / 2,
            height: S,
            background: color,
            filter: "brightness(1.25)",
            transform: "rotateX(90deg)",
            boxShadow: `0 0 50px ${color}`,
          }}
        />
      </motion.div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <label className="block">
      <span className="mb-3 flex items-center justify-between gap-3 text-sm">
        <span className="text-zinc-300">{label}</span>
        <span className="font-mono font-medium text-[#C2F527]">{format(value)}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={onChange}
        className="h-2 w-full cursor-pointer appearance-none rounded-full accent-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#C2F527] [&::-webkit-slider-thumb]:shadow-[0_0_14px_#C2F527] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[#C2F527]"
        style={{
          background: `linear-gradient(to right, ${PRIMARY} ${percent}%, #30342b ${percent}%)`,
        }}
      />
      <span className="mt-2 flex justify-between font-mono text-[11px] text-zinc-500">
        <span>{format(min)}</span>
        <span>{format(max)}</span>
      </span>
    </label>
  );
}

/* ---------- Hero scene ---------- */

const slabs = [
  { z: -90, y: 120, title: "Input tokens", body: "I = requests × input tokens" },
  { z: -30, y: 40, title: "Output tokens", body: "O = requests × output tokens" },
  { z: 30, y: -40, title: "Baseline cost", body: "(I × Pᵢ + O × Pₒ) / 1M" },
  { z: 90, y: -120, title: "Savings", body: "current cost − optimized cost" },
];
const chips = ["I", "O", "Pᵢ", "Pₒ", "1M", "Σ"];

function HeroScene() {
  const reduce = useReducedMotion();
  const ry = useSpring(useMotionValue(-22), { stiffness: 60, damping: 14 });
  const rx = useSpring(useMotionValue(58), { stiffness: 60, damping: 14 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(-22 + px * 50);
    rx.set(58 - py * 24);
  };
  const reset = () => {
    ry.set(-22);
    rx.set(58);
  };
  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="relative mx-auto h-[520px] w-full max-w-lg touch-none"
      style={{ perspective: 1300 }}
      role="img"
      aria-label="Interactive 3D stack showing input tokens, output tokens, baseline cost and savings"
    >
      <div aria-hidden="true" className="absolute inset-12 rounded-full bg-[#C2F527]/10 blur-[90px]" />
      <motion.div
        className="absolute inset-0"
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
      >
        {/* orbit ring of symbols */}
        <div
          className="tw-orbit absolute left-1/2 top-1/2 size-0"
          style={{ transformStyle: "preserve-3d", transform: "translateZ(0)" }}
        >
          {chips.map((c, i) => (
            <span
              key={c}
              className="absolute -left-5 -top-5 grid size-10 place-items-center rounded-full border border-[#C2F527]/40 bg-[#0d0f0a] font-mono text-sm text-[#C2F527] shadow-[0_0_24px_-4px_#C2F527]"
              style={{ transform: `rotateY(${i * 60}deg) translateZ(230px) rotateX(-58deg)` }}
            >
              {c}
            </span>
          ))}
        </div>
        {/* floor grid */}
        <div
          aria-hidden="true"
          className="tw-grid absolute left-1/2 top-1/2 h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40"
          style={{
            transform: "translate(-50%,-50%) translateZ(-140px)",
            backgroundImage:
              "linear-gradient(rgba(194,245,39,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(194,245,39,.25) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage: "radial-gradient(circle, #000 25%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(circle, #000 25%, transparent 70%)",
          }}
        />
        {/* stacked glass slabs, each floating at its own depth */}
        {slabs.map((s, i) => (
          <div
            key={s.title}
            className="absolute left-1/2 top-1/2 w-[300px] -ml-[150px] -mt-[48px]"
            style={{ transform: `translateZ(${s.z * 1.6}px)`, transformStyle: "preserve-3d" }}
          >
            <div
              className="tw-float rounded-2xl border p-5 backdrop-blur-sm"
              style={{
                animationDelay: `${i * 0.5}s`,
                transform: "rotateX(-58deg)",
                borderColor: i === 3 ? "rgba(194,245,39,.7)" : "rgba(255,255,255,.14)",
                background:
                  i === 3
                    ? "linear-gradient(135deg, rgba(194,245,39,.28), rgba(194,245,39,.06))"
                    : "linear-gradient(135deg, rgba(255,255,255,.09), rgba(255,255,255,.02))",
                boxShadow:
                  i === 3
                    ? "0 0 60px -10px #C2F527"
                    : "0 20px 50px -20px rgba(0,0,0,.8)",
              }}
            >
              <p className={`text-xs ${i === 3 ? "text-[#C2F527]" : "text-zinc-400"}`}>{s.title}</p>
              <p className="mt-2 font-mono text-sm text-white">{s.body}</p>
            </div>
          </div>
        ))}
      </motion.div>
      <p className="absolute inset-x-0 bottom-0 text-center text-xs text-zinc-500">
        Move your pointer to turn the stack
      </p>
    </div>
  );
}

/* ---------- Calculator ---------- */

function CalculatorLab() {
  const [inputs, setInputs] = useState<Inputs>(DEFAULT_INPUTS);
  const reduce = useReducedMotion();
  const sceneRef = useRef<HTMLDivElement>(null);
  const ry = useSpring(useMotionValue(-28), { stiffness: 80, damping: 14 });
  const inputTokens = inputs.requests * inputs.input;
  const outputTokens = inputs.requests * inputs.output;
  const current = calculate(inputs.requests, inputs.input, inputs.output, 5, 15);
  const optimized = calculate(inputs.requests, inputs.input, inputs.output, 2, 6);
  const savings = current - optimized;
  const percentage = current > 0 ? (savings / current) * 100 : 0;
  const max = Math.max(current, optimized, 1);
  const update = (key: keyof Inputs) => (event: ChangeEvent<HTMLInputElement>) =>
    setInputs((p) => ({ ...p, [key]: Number(event.target.value) }));
  const spin = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(-28 + ((e.clientX - r.left) / r.width - 0.5) * 90);
  };

  return (
    <section id="calculator" className="scroll-mt-28">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Explore the cost formula
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Adjust the workload and watch the two cost columns rise and fall. Move over the scene to rotate it.
          </p>
        </div>
        <button type="button" onClick={() => setInputs({ ...DEFAULT_INPUTS })} className={outline}>
          <RefreshCw size={15} /> Reset example
        </button>
      </div>
      <div className={`${card} grid overflow-hidden lg:grid-cols-2`}>
        <div className="space-y-7 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <SlidersHorizontal size={20} className="text-[#C2F527]" />
            <h3 className="font-display text-lg font-medium">Workload inputs</h3>
          </div>
          <Slider label="Monthly requests" min={0} max={1_000_000} step={10_000} value={inputs.requests} onChange={update("requests")} />
          <Slider label="Input tokens per request" min={0} max={10_000} step={100} value={inputs.input} onChange={update("input")} />
          <Slider label="Output tokens per request" min={0} max={5_000} step={50} value={inputs.output} onChange={update("output")} />
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs text-zinc-400">Monthly input tokens</p>
              <p className="mt-3 break-all font-mono text-lg">{format(inputTokens / 1_000_000)}M</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs text-zinc-400">Monthly output tokens</p>
              <p className="mt-3 break-all font-mono text-lg">{format(outputTokens / 1_000_000)}M</p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 bg-[#080a07]/70 p-6 sm:p-8 lg:border-l lg:border-t-0">
          <div className="flex items-center gap-3">
            <Calculator size={20} className="text-[#C2F527]" />
            <h3 className="font-display text-lg font-medium">Illustrative monthly costs</h3>
          </div>
          <p className="mt-3 text-xs leading-6 text-zinc-400">
            Synthetic rates per million input/output tokens: current $5/$15; alternative $2/$6. These are not actual provider prices.
          </p>

          <div
            ref={sceneRef}
            onPointerMove={spin}
            className="relative mt-4 flex h-[310px] items-end justify-center overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_50%_100%,rgba(194,245,39,0.10),transparent_70%)] pb-14"
            style={{ perspective: 900 }}
            aria-hidden="true"
          >
            <motion.div
              style={{ rotateX: -20, rotateY: ry, transformStyle: "preserve-3d" }}
              className="relative flex gap-12"
            >
              <div
                className="absolute left-1/2 top-full h-[340px] w-[420px] -translate-x-1/2 -translate-y-1/2"
                style={{
                  transform: "translateX(-50%) translateY(-50%) rotateX(90deg)",
                  backgroundImage:
                    "linear-gradient(rgba(194,245,39,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(194,245,39,.3) 1px, transparent 1px)",
                  backgroundSize: "34px 34px",
                  maskImage: "radial-gradient(ellipse, #000 30%, transparent 72%)",
                  WebkitMaskImage: "radial-gradient(ellipse, #000 30%, transparent 72%)",
                }}
              />
              <Bar3D h={Math.max(6, (current / max) * 200)} color="#73776e" />
              <Bar3D h={Math.max(6, (optimized / max) * 200)} color={PRIMARY} />
            </motion.div>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-16 text-xs">
              <span className="w-28 text-center text-zinc-300">Current<br /><b className="font-mono text-white">{money(current)}</b></span>
              <span className="w-28 text-center text-zinc-300">Alternative<br /><b className="font-mono text-[#C2F527]">{money(optimized)}</b></span>
            </div>
          </div>
          <p className="sr-only">
            Current monthly cost {money(current)}. Alternative monthly cost {money(optimized)}.
          </p>

          <div aria-live="polite" className="mt-6 rounded-2xl border border-[#C2F527]/20 bg-[#C2F527]/5 p-5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className="text-zinc-300">Estimated monthly savings</span>
              <ArrowDownRight className="size-5 text-[#C2F527]" />
            </div>
            <p className="mt-3 break-words font-display text-4xl font-semibold text-[#C2F527]">
              {money(savings)}
            </p>
            <p className="mt-2 text-xs text-zinc-400">
              {format(percentage)}% lower cost · {money(savings * 12)} annual projection
            </p>
            <p className="mt-3 text-xs leading-5 text-zinc-500">
              Assumes constant traffic for 12 months and equal task suitability. No other discounts are included.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Strategy carousel ---------- */

function StrategyExplorer() {
  const [selected, setSelected] = useState(0);
  const reduce = useReducedMotion();
  const n = strategies.length;
  const step = 360 / n;
  const strategy = strategies[selected];
  const Icon = strategy.icon;
  const go = (d: number) => setSelected((s) => (s + d + n) % n);

  return (
    <section id="strategies" className="scroll-mt-28">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-semibold tracking-tight">
            Five optimization strategies
          </h2>
          <p className="mt-2 text-sm leading-6 text-zinc-400">
            Spin the ring to explore the logic, eligibility and limitations of each technique.
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous strategy" onClick={() => go(-1)} className={outline}>
            <ArrowLeft size={16} />
          </button>
          <button type="button" aria-label="Next strategy" onClick={() => go(1)} className={outline}>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>

      <div className="relative mt-4 h-[330px] overflow-hidden" style={{ perspective: 1500 }}>
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-72 w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C2F527]/[0.06] blur-3xl"
        />
        <motion.div
          className="absolute left-1/2 top-1/2 size-0"
          style={{ transformStyle: "preserve-3d" }}
          animate={{ rotateY: -selected * step }}
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 70, damping: 16 }}
        >
          {strategies.map((item, i) => {
            const ItemIcon = item.icon;
            const active = selected === i;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(i)}
                className={`absolute -left-[115px] -top-[110px] flex h-[220px] w-[230px] flex-col justify-between rounded-3xl border p-5 text-left transition-[border-color,background-color,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527] ${
                  active
                    ? "border-[#C2F527]/70 bg-[#161a10] opacity-100 shadow-[0_0_60px_-12px_#C2F527]"
                    : "max-sm:hidden border-white/10 bg-[#11130f] opacity-60 hover:opacity-90"
                }`}
                style={{ transform: `rotateY(${i * step}deg) translateZ(310px)`, backfaceVisibility: "hidden" }}
              >
                <span
                  className={`grid size-12 place-items-center rounded-xl ${active ? "bg-[#C2F527] text-black" : "bg-white/5 text-zinc-400"}`}
                >
                  <ItemIcon size={22} />
                </span>
                <span>
                  <span className="block font-display text-lg font-medium text-white">{item.title}</span>
                  <span className="mt-1 block text-xs leading-5 text-zinc-400">{item.short}</span>
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>

      <motion.div
        key={strategy.id}
        initial={reduce ? false : { opacity: 0, rotateX: -12, y: 16 }}
        animate={{ opacity: 1, rotateX: 0, y: 0 }}
        style={{ transformPerspective: 1200 }}
        className={`${card} relative mt-2 overflow-hidden p-6 sm:p-8`}
      >
        <Icon aria-hidden="true" className="pointer-events-none absolute -right-6 -top-6 size-40 rotate-12 text-[#C2F527]/5" />
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <h3 className="font-display text-2xl font-semibold text-white">{strategy.title}</h3>
            <p className="mt-4 text-sm leading-7 text-zinc-300">{strategy.description}</p>
            <div className="mt-6 rounded-xl border border-[#C2F527]/20 bg-[#C2F527]/5 p-4">
              <p className="font-mono text-xs leading-6 text-[#C2F527]">{strategy.formula}</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold">Eligibility</h4>
            <ul className="mt-3 space-y-2">
              {strategy.conditions.map((c) => (
                <li key={c} className="flex gap-3 text-sm leading-6 text-zinc-400">
                  <CheckCircle2 size={16} className="mt-1 shrink-0 text-[#C2F527]" />
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex gap-3 border-t border-white/10 pt-5 text-xs leading-6 text-zinc-400">
              <Info size={17} className="mt-0.5 shrink-0 text-amber-300" />
              <span>{strategy.limitation}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ---------- Page ---------- */

const rules = [
  { title: "No duplicate discounts", text: "Strategies are evaluated against remaining eligible costs. Only documented compatible discounts may overlap; incremental savings must reconcile to the total." },
  { title: "Quality constraints first", text: "Model alternatives must respect the selected task and quality tier. Suitability is an estimate, not an independent benchmark or certification." },
  { title: "Monthly & annual estimates", text: "Savings equal baseline spending minus optimized spending. Percentage is savings divided by baseline (zero if baseline is zero). Annual estimates use 12 identical months." },
  { title: "Pricing traceability", text: "Live results should record the provider source, catalogue version and date of verification. Missing or stale prices must be disclosed rather than guessed." },
  { title: "Scope of the estimate", text: "Token charges are the primary focus. Taxes, infrastructure, fine-tuning, tools, additional fees and operational costs are excluded unless explicitly modeled." },
  { title: "Validate before deploying", text: "TokenWise provides scenarios, not guaranteed savings. Verify rates, evaluate output quality, test latency, and monitor usage before production changes." },
];

export default function Methodology() {
  const reduce = useReducedMotion();
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#080a07] px-4 pb-20 pt-6 sm:pt-8 text-white sm:px-6 lg:px-8">
      <style>{CSS}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[750px] bg-[radial-gradient(ellipse_at_top,rgba(194,245,39,0.14),transparent_65%)]"
      />
      <div className="mx-auto max-w-7xl space-y-10 sm:space-y-14 lg:space-y-16">
        <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
          <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
            <p className="flex items-center gap-2 text-sm text-[#C2F527]">
              <ShieldCheck size={18} /> Methodology
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl">
              Every token.
              <br />
              <span className="text-[#C2F527]">Accounted for.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-zinc-400">
              Understand the calculations behind TokenWise, how potential savings are estimated, and the assumptions that affect your results.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#calculator" className={btn}>
                Try the calculation <ArrowRight size={16} />
              </a>
              <Link to="/optimizer" className={outline}>
                Open optimizer <ArrowUpRight size={16} />
              </Link>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-3 text-xs text-zinc-400">
              {[
                ["5", "strategies"],
                ["12", "month projection"],
                ["0", "guessed prices"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                  <dt className="font-display text-2xl font-semibold text-white">{v}</dt>
                  <dd className="mt-1">{l}</dd>
                </div>
              ))}
            </dl>
          </motion.div>
          <HeroScene />
        </section>

        <CalculatorLab />
        <StrategyExplorer />

        <section id="rules" className={`${card} scroll-mt-28 p-6 sm:p-8`}>
          <h2 className="font-display text-2xl font-semibold">Calculation rules & limitations</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {rules.map((item) => (
              <TiltCard key={item.title} className="h-full rounded-2xl border border-white/10 bg-black/25 p-5">
                <h3 className="font-medium text-white">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-400">{item.text}</p>
              </TiltCard>
            ))}
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#C2F527]/15 bg-[#C2F527]/5 p-4 text-sm leading-6 text-zinc-300">
            <Info className="mt-0.5 size-5 shrink-0 text-[#C2F527]" />
            This page documents the intended calculation methodology. The calculator is an educational, local example; live analysis and provider pricing verification require the backend.
          </div>
        </section>

        <TiltCard max={4} className={`${card} border-[#C2F527]/25 p-6 sm:p-10`}>
          <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-3xl font-semibold">Put the methodology to work.</h2>
              <p className="mt-2 text-sm text-zinc-400">
                Start with your actual workload and compare optimization scenarios.
              </p>
            </div>
            <Link to="/optimizer" className={btn}>
              Start optimizing <ArrowUpRight size={16} />
            </Link>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}