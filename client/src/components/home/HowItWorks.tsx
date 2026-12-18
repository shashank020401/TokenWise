import { useEffect, useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  Workflow,
  Terminal,
  Calculator,
  ChartNoAxesCombined,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Cpu,
  Database,
  Layers3,
  GitBranch,
  Coins,
  FileText,
  ChevronLeft,
  ChevronRight,
  Braces,
  Activity,
  Pause,
  Play,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

const ease = [0.22, 1, 0.36, 1] as const;
const AUTOPLAY_MS = 7000;
const preserve3d = { transformStyle: "preserve-3d" } as const;
const z = (px: number) => ({ transform: `translateZ(${px}px)` });

/* ---------------------------------- */
/* Data                               */
/* ---------------------------------- */

const steps = [
  {
    number: "01",
    icon: Terminal,
    label: "Configure",
    title: "Describe your workload.",
    description:
      "Enter your AI usage in plain English or configure your workload manually. Review your model, request volume, token usage and quality requirements.",
    highlights: [
      "AI-assisted workload extraction",
      "Manual configuration available",
      "Review and edit extracted inputs",
    ],
    chips: [
      {
        icon: Sparkles,
        text: "Parsed in 1.2s",
        pos: "-top-5 -right-3 sm:-right-8",
        depth: 90,
      },
      {
        icon: Braces,
        text: "6 fields found",
        pos: "-bottom-5 -left-3 sm:-left-8",
        depth: 70,
      },
    ],
  },
  {
    number: "02",
    icon: Calculator,
    label: "Analyze",
    title: "Let the numbers do the work.",
    description:
      "Compare model pricing and evaluate five optimization strategies using deterministic calculations, transparent assumptions and quality constraints.",
    highlights: [
      "Provider pricing comparisons",
      "Five optimization strategies",
      "Avoid overlapping savings",
    ],
    chips: [
      {
        icon: Cpu,
        text: "5 strategies",
        pos: "-top-5 -left-3 sm:-left-8",
        depth: 90,
      },
      {
        icon: ShieldCheck,
        text: "Quality locked",
        pos: "-bottom-5 -right-3 sm:-right-8",
        depth: 70,
      },
    ],
  },
  {
    number: "03",
    icon: ChartNoAxesCombined,
    label: "Optimize",
    title: "Discover smarter spending.",
    description:
      "Explore your estimated monthly and annual savings, compare suitable model alternatives and receive a shareable optimization report.",
    highlights: [
      "Detailed savings breakdown",
      "Alternative model recommendations",
      "Shareable optimization report",
    ],
    chips: [
      {
        icon: ArrowDownRight,
        text: "-60% cost",
        pos: "-top-5 -right-3 sm:-right-8",
        depth: 100,
      },
      {
        icon: FileText,
        text: "Report ready",
        pos: "-bottom-5 -left-3 sm:-left-8",
        depth: 70,
      },
    ],
  },
];

const strategies: {
  name: string;
  description: string;
  icon: LucideIcon;
  saving: string;
}[] = [
  {
    name: "Model selection",
    description: "Quality-compatible alternatives",
    icon: Cpu,
    saving: "-34%",
  },
  {
    name: "Prompt caching",
    description: "Repeated prompt prefixes",
    icon: Database,
    saving: "-12%",
  },
  {
    name: "Batch processing",
    description: "Eligible asynchronous requests",
    icon: Layers3,
    saving: "-8%",
  },
  {
    name: "Intelligent routing",
    description: "Workload distribution",
    icon: GitBranch,
    saving: "-4%",
  },
  {
    name: "Committed capacity",
    description: "Assumed discount scenario",
    icon: Coins,
    saving: "-2%",
  },
];

const PROMPT =
  "We use Gemini for customer support with 100,000 monthly requests, averaging 2,000 input tokens and 500 output tokens per request.";

const fields = [
  { label: "Provider", value: "Google" },
  { label: "Model", value: "Needs review" },
  { label: "Monthly requests", value: "100,000" },
  { label: "Input tokens", value: "2,000" },
  { label: "Output tokens", value: "500" },
  { label: "Task type", value: "Chat" },
];

/* ---------------------------------- */
/* Hooks                              */
/* ---------------------------------- */

const useTyping = (text: string, speed = 18) => {
  const reduce = useReducedMotion();
  const [count, setCount] = useState(reduce ? text.length : 0);

  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          window.clearInterval(id);
          return c;
        }
        return c + 1;
      });
    }, speed);
    return () => window.clearInterval(id);
  }, [text, speed, reduce]);

  return { shown: text.slice(0, count), done: count >= text.length };
};

const useCountUp = (target: number, delay = 0.2) => {
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? target : 0);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(0, target, {
      duration: 1.4,
      delay,
      ease,
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [target, delay, reduce]);

  return value;
};

/* ---------------------------------- */
/* Step 01 — Workload                 */
/* ---------------------------------- */

const WorkloadPreview = () => {
  const reduce = useReducedMotion();
  const { shown, done } = useTyping(PROMPT);

  return (
    <div className="space-y-4" style={preserve3d}>
      <div
        className="rounded-2xl border border-white/10 bg-background/80 p-5"
        style={z(24)}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal size={16} className="text-primary" />
            <span className="font-mono text-[10px] tracking-wider text-muted">
              WORKLOAD INPUT
            </span>
          </div>
          <Sparkles size={16} className="text-primary" />
        </div>

        <p className="min-h-[84px] text-sm leading-relaxed text-foreground/80">
          {shown}
          {!reduce && (
            <motion.span
              animate={{ opacity: [1, 0.15, 1] }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="ml-0.5 inline-block h-4 w-[3px] translate-y-0.5 rounded-full bg-primary"
            />
          )}
        </p>
      </div>

      <div className="flex items-center justify-center gap-3" style={z(40)}>
        <div className="h-px flex-1 bg-linear-to-r from-transparent to-primary/40" />
        <motion.div
          animate={
            reduce
              ? undefined
              : { y: [0, -5, 0], rotate: done ? [0, 90, 0] : 0 }
          }
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_30px_#C2F52735]"
        >
          <Braces size={21} />
        </motion.div>
        <div className="h-px flex-1 bg-linear-to-l from-transparent to-primary/40" />
      </div>

      <div
        className="rounded-2xl border border-primary/15 bg-background/80 p-5"
        style={z(16)}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Braces size={16} className="text-primary" />
            <span className="font-mono text-[10px] tracking-wider text-primary">
              EXTRACTED DATA
            </span>
          </div>
          <span className="rounded-full border border-primary/15 bg-primary/5 px-2.5 py-1 font-mono text-[9px] text-primary">
            EDITABLE
          </span>
        </div>

        <div
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          style={preserve3d}
        >
          {fields.map((f, i) => (
            <motion.div
              key={f.label}
              initial={reduce ? false : { opacity: 0, y: 14, rotateX: -50 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{
                duration: 0.45,
                delay: reduce ? 0 : 0.5 + i * 0.09,
                ease,
              }}
              style={{ ...z(12), transformOrigin: "top" }}
              className="rounded-lg border border-white/5 bg-white/3 p-3"
            >
              <p className="text-[10px] text-muted">{f.label}</p>
              <p className="mt-1.5 font-mono text-xs font-medium text-primary">
                {f.value}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Step 02 — Analysis                 */
/* ---------------------------------- */

const AnalysisPreview = () => {
  const reduce = useReducedMotion();

  return (
    <div className="space-y-4" style={preserve3d}>
      <div
        className="relative overflow-hidden rounded-2xl border border-primary/20 bg-primary/5 p-5"
        style={z(26)}
      >
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-12 size-40 rounded-full bg-primary/15 blur-3xl"
        />
        <div className="relative flex items-center gap-4">
          <div className="relative flex size-14 shrink-0 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
            <motion.div
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              className="absolute inset-1 rounded-xl border border-dashed border-primary/40"
            />
            <motion.div
              animate={reduce ? undefined : { rotate: -360 }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-1.5 rounded-2xl border border-primary/15"
            />
            <Calculator size={25} />
          </div>
          <div>
            <h4 className="font-display font-semibold">Optimization Engine</h4>
            <p className="mt-1 font-mono text-[10px] text-primary">
              DETERMINISTIC ANALYSIS
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-2" style={preserve3d}>
        {strategies.map(({ name, description, icon: Icon, saving }, i) => (
          <motion.div
            key={name}
            initial={reduce ? false : { opacity: 0, x: -30, rotateY: 25 }}
            animate={{ opacity: 1, x: 0, rotateY: 0 }}
            transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.12, ease }}
            style={{ ...z(10 + i * 5), transformOrigin: "left" }}
            className="relative flex items-center gap-3 overflow-hidden rounded-xl border border-white/8 bg-background/80 p-3.5"
          >
            {!reduce && (
              <motion.span
                aria-hidden="true"
                initial={{ x: "-100%" }}
                animate={{ x: "100%" }}
                transition={{
                  duration: 0.9,
                  delay: 0.5 + i * 0.12,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 bg-linear-to-r from-transparent via-primary/15 to-transparent"
              />
            )}
            <div className="relative flex size-10 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
              <Icon size={19} strokeWidth={1.7} />
            </div>
            <div className="relative min-w-0 flex-1">
              <h5 className="text-sm font-medium">{name}</h5>
              <p className="mt-1 text-[10px] text-muted">{description}</p>
            </div>
            <span className="relative font-mono text-xs text-primary">
              {saving}
            </span>
            <motion.span
              initial={reduce ? false : { scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                delay: reduce ? 0 : 0.7 + i * 0.12,
                type: "spring",
                stiffness: 400,
              }}
              className="relative"
            >
              <CheckCircle2 size={17} className="shrink-0 text-primary" />
            </motion.span>
          </motion.div>
        ))}
      </div>

      <div
        className="flex items-center gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4"
        style={z(14)}
      >
        <ShieldCheck size={19} className="shrink-0 text-primary" />
        <span className="text-xs leading-relaxed text-muted">
          Quality constraints and overlapping savings are considered before
          recommending changes.
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Step 03 — Results                  */
/* ---------------------------------- */

const ResultsPreview = () => {
  const reduce = useReducedMotion();
  const monthly = useCountUp(1050);
  const annual = useCountUp(12600, 0.4);
  const pct = useCountUp(60, 0.2);

  const costs = [
    {
      label: "Current monthly cost",
      amount: "$1,750",
      width: "100%",
      color: "bg-zinc-600",
    },
    {
      label: "Optimized monthly cost",
      amount: "$700",
      width: "40%",
      color: "bg-primary",
    },
  ];

  return (
    <div className="space-y-4" style={preserve3d}>
      <div
        className="relative overflow-hidden rounded-2xl border border-primary/25 bg-linear-to-br from-primary/10 via-surface to-background p-6"
        style={z(40)}
      >
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-16 size-52 rounded-full bg-primary/15 blur-3xl"
        />
        <div className="relative flex items-center justify-between">
          <span className="font-mono text-[10px] tracking-wider text-muted">
            MONTHLY SAVINGS
          </span>
          <ArrowDownRight size={22} className="text-primary" />
        </div>
        <div className="relative mt-4 font-mono text-5xl font-bold tracking-tighter text-primary drop-shadow-[0_0_24px_#C2F52750] sm:text-6xl">
          ${monthly.toLocaleString("en-US")}
        </div>
        <div className="relative mt-4 flex items-center gap-2">
          <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 font-mono text-xs text-primary">
            {pct}% lower cost
          </span>
          <span className="text-[10px] text-muted">Example scenario</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3" style={preserve3d}>
        <div
          className="rounded-xl border border-white/8 bg-background/80 p-4"
          style={z(26)}
        >
          <Coins size={18} className="text-primary" />
          <p className="mt-3 text-[10px] text-muted">Annual savings</p>
          <p className="mt-1 font-mono text-lg font-semibold text-primary sm:text-xl">
            ${annual.toLocaleString("en-US")}
          </p>
        </div>
        <div
          className="rounded-xl border border-white/8 bg-background/80 p-4"
          style={z(18)}
        >
          <Activity size={18} className="text-primary" />
          <p className="mt-3 text-[10px] text-muted">Monthly requests</p>
          <p className="mt-1 font-mono text-lg font-semibold sm:text-xl">
            100,000
          </p>
        </div>
      </div>

      <div
        className="space-y-5 rounded-2xl border border-white/8 bg-background/80 p-5"
        style={z(12)}
      >
        {costs.map((c, i) => (
          <div key={c.label}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="text-xs text-muted">{c.label}</span>
              <span className="font-mono text-xs font-medium">{c.amount}</span>
            </div>
            <div className="h-4 overflow-hidden rounded-md bg-white/5">
              <motion.div
                initial={{ width: reduce ? c.width : 0 }}
                animate={{ width: c.width }}
                transition={{
                  duration: reduce ? 0 : 1.1,
                  delay: reduce ? 0 : 0.3 + i * 0.2,
                  ease,
                }}
                className={`h-full rounded-md ${c.color} ${
                  i === 1 ? "shadow-[0_0_16px_#C2F52780]" : ""
                }`}
              />
            </div>
          </div>
        ))}
      </div>

      <div
        className="flex items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4"
        style={z(20)}
      >
        <div className="flex items-center gap-3">
          <FileText size={19} className="shrink-0 text-primary" />
          <div>
            <p className="text-xs font-medium">Optimization report</p>
            <p className="mt-1 text-[10px] text-muted">
              Shareable results preview
            </p>
          </div>
        </div>
        <ArrowUpRight size={17} className="text-primary" />
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 3D Dashboard                       */
/* ---------------------------------- */

const FloatingChip = ({
  icon: Icon,
  text,
  pos,
  depth,
  index,
}: {
  icon: LucideIcon;
  text: string;
  pos: string;
  depth: number;
  index: number;
}) => {
  const reduce = useReducedMotion();
  return (
    <div className={`absolute ${pos} z-20`} style={z(depth)}>
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.6 }}
        animate={
          reduce
            ? { opacity: 1, scale: 1 }
            : { opacity: 1, scale: 1, y: [0, index ? 8 : -8, 0] }
        }
        transition={{
          opacity: { duration: 0.4, delay: 0.6 },
          scale: { type: "spring", delay: 0.6 },
          y: { duration: 4 + index, repeat: Infinity, ease: "easeInOut" },
        }}
        className="flex items-center gap-2 rounded-full border border-primary/30 bg-background/90 px-3.5 py-2 shadow-[0_12px_40px_#00000080,0_0_24px_#C2F52725] backdrop-blur-md"
      >
        <Icon size={14} className="text-primary" />
        <span className="font-mono text-[10px] whitespace-nowrap text-foreground">
          {text}
        </span>
      </motion.div>
    </div>
  );
};

const WorkflowDashboard = ({ activeStep }: { activeStep: number }) => {
  const reduce = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(rotateX, { stiffness: 110, damping: 20 });
  const springY = useSpring(rotateY, { stiffness: 110, damping: 20 });
  const glareX = useTransform(springY, [-12, 12], [0, 100]);
  const glare = useMotionTemplate`linear-gradient(115deg, transparent ${glareX}%, #ffffff0a, transparent)`;

  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mouseX}px ${mouseY}px, #C2F52720, transparent 80%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mouseX.set(x);
    mouseY.set(y);
    rotateX.set(-(y / r.height - 0.5) * 16);
    rotateY.set((x / r.width - 0.5) * 18);
  };

  const reset = () => {
    rotateX.set(0);
    rotateY.set(0);
    mouseX.set(-400);
    mouseY.set(-400);
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ perspective: 1600 }}
      className="relative min-w-0 px-2 py-6 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 rounded-[60px] bg-primary/8 blur-3xl"
      />

      <motion.div
        initial={
          reduce ? false : { opacity: 0, rotateY: -35, rotateX: 15, y: 40 }
        }
        whileInView={{ opacity: 1, rotateY: 0, rotateX: 0, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.1, ease }}
        style={preserve3d}
      >
        <motion.div
          style={{
            ...preserve3d,
            rotateX: reduce ? 0 : springX,
            rotateY: reduce ? 0 : springY,
          }}
          className="relative"
        >
          {/* Back plates for physical depth */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[28px] border border-primary/10 bg-primary/3"
            style={z(-70)}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-[28px] border border-white/6 bg-surface/60"
            style={z(-35)}
          />

          {/* Floating chips */}
          <AnimatePresence>
            {steps[activeStep].chips.map((chip, i) => (
              <FloatingChip
                key={`${activeStep}-${chip.text}`}
                {...chip}
                index={i}
              />
            ))}
          </AnimatePresence>

          {/* Main card */}
          <div
            className="relative rounded-[28px] border border-white/12 bg-surface shadow-[0_40px_120px_#000000a0,0_0_0_1px_#C2F52712]"
            style={preserve3d}
          >
            {/* Clipped decorative layer */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px]"
            >
              <motion.div
                className="absolute inset-0"
                style={{ background: spotlight }}
              />
              <motion.div
                className="absolute inset-0"
                style={{ background: glare }}
              />
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:18px_18px]" />
            </div>

            {/* Header */}
            <div
              className="relative flex items-center justify-between gap-3 rounded-t-[28px] border-b border-border bg-background/50 px-5 py-4"
              style={z(8)}
            >
              <div className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-zinc-600" />
                <span className="size-2.5 rounded-full bg-zinc-500" />
                <span className="size-2.5 rounded-full bg-primary" />
              </div>
              <span className="font-mono text-[10px] tracking-wider text-muted">
                TOKENWISE ENGINE
              </span>
              <div className="flex items-center gap-2">
                <motion.span
                  animate={reduce ? undefined : { opacity: [1, 0.3, 1] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                  className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]"
                />
                <span className="font-mono text-[9px] text-primary">DEMO</span>
              </div>
            </div>

            {/* Body */}
            <div
              id="workflow-preview"
              role="region"
              aria-label={`${steps[activeStep].label} preview`}
              className="relative min-h-[520px] p-4 sm:p-6"
              style={preserve3d}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeStep}
                  initial={reduce ? false : { opacity: 0, rotateY: 6, x: 14 }}
                  animate={{ opacity: 1, rotateY: 0, x: 0 }}
                  exit={{
                    opacity: 0,
                    rotateY: reduce ? 0 : -4,
                    x: reduce ? 0 : -10,
                    transition: { duration: reduce ? 0 : 0.15 },
                  }}
                  transition={{ duration: reduce ? 0 : 0.4, ease }}
                  style={preserve3d}
                >
                  {activeStep === 0 && <WorkloadPreview />}
                  {activeStep === 1 && <AnalysisPreview />}
                  {activeStep === 2 && <ResultsPreview />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Progress */}
            <div
              className="relative border-t border-border px-5 py-4"
              style={z(8)}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] text-muted">
                  STEP 0{activeStep + 1} / 03
                </span>
                <span className="font-mono text-[10px] text-primary">
                  {Math.round(((activeStep + 1) / 3) * 100)}%
                </span>
              </div>
              <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/8">
                <motion.div
                  initial={false}
                  animate={{ width: `${((activeStep + 1) / 3) * 100}%` }}
                  transition={{ duration: reduce ? 0 : 0.6, ease }}
                  className="h-full rounded-full bg-primary shadow-[0_0_12px_#C2F527]"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Tilt wrapper for step buttons      */
/* ---------------------------------- */

const TiltButton = ({
  children,
  className,
  onClick,
  pressed,
}: {
  children: ReactNode;
  className: string;
  onClick: () => void;
  pressed: boolean;
}) => {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 200, damping: 18 });
  const ry = useSpring(0, { stiffness: 200, damping: 18 });

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 18);
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 18);
  };

  return (
    <div style={{ perspective: 700 }} className="min-w-0">
      <motion.button
        type="button"
        aria-pressed={pressed}
        aria-controls="workflow-preview"
        onClick={onClick}
        onPointerMove={move}
        onPointerLeave={() => {
          rx.set(0);
          ry.set(0);
        }}
        whileTap={reduce ? undefined : { scale: 0.96 }}
        style={{
          rotateX: reduce ? 0 : rx,
          rotateY: reduce ? 0 : ry,
          ...preserve3d,
        }}
        className={className}
      >
        {children}
      </motion.button>
    </div>
  );
};

/* ---------------------------------- */
/* Main Section                       */
/* ---------------------------------- */

const HowItWorks = () => {
  const reduce = useReducedMotion();
  const [activeStep, setActiveStep] = useState(0);
  const [playing, setPlaying] = useState(!reduce);
  const currentStep = steps[activeStep];

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(
      () => setActiveStep((s) => (s + 1) % steps.length),
      AUTOPLAY_MS,
    );
    return () => window.clearTimeout(id);
  }, [activeStep, playing]);

  const goTo = (i: number) => {
    setPlaying(false);
    setActiveStep(i);
  };
  const previousStep = () => goTo(Math.max(0, activeStep - 1));
  const nextStep = () => goTo(Math.min(steps.length - 1, activeStep + 1));

  return (
    <section
      id="how-it-works"
      aria-labelledby="workflow-heading"
      className="relative isolate scroll-mt-28 overflow-hidden"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          animate={reduce ? undefined : { x: [0, -60, 0], y: [0, 40, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 right-0 size-[560px] rounded-full bg-primary/8 blur-[150px]"
        />
        <div className="absolute bottom-0 left-0 size-[400px] rounded-full bg-primary/5 blur-[140px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse,black,transparent_75%)]" />
        {/* Perspective floor grid */}
        <div
          className="absolute inset-x-0 bottom-0 h-[420px] opacity-40 [mask-image:linear-gradient(to_top,black,transparent)]"
          style={{ perspective: 500 }}
        >
          <div
            className="absolute inset-x-[-50%] bottom-0 h-[200%] origin-bottom bg-[linear-gradient(#C2F52718_1px,transparent_1px),linear-gradient(90deg,#C2F52718_1px,transparent_1px)] [background-size:56px_56px]"
            style={{ transform: "rotateX(72deg)" }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Heading */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.6, ease }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
            <Workflow size={14} className="text-primary" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
              How it works
            </span>
          </div>

          <h2
            id="workflow-heading"
            className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.045em] sm:text-5xl lg:text-6xl"
          >
            From complexity.
            <br />
            <span className="bg-linear-to-r from-primary via-[#E4FF8A] to-primary bg-clip-text text-transparent">
              To clarity.
            </span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Three simple steps to understand your AI spending, discover
            optimization opportunities and make more informed decisions.
          </p>
        </motion.div>

        {/* Step navigation */}
        <div
          role="group"
          aria-label="Optimization workflow steps"
          className="relative mx-auto mt-10 grid max-w-4xl grid-cols-3 gap-2 sm:mt-12 sm:gap-5"
        >
          <div
            aria-hidden="true"
            className="absolute top-1/2 right-[16%] left-[16%] hidden h-px -translate-y-1/2 bg-border sm:block"
          >
            <motion.div
              initial={false}
              animate={{ width: `${(activeStep / 2) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.6, ease }}
              className="h-full bg-primary shadow-[0_0_12px_#C2F527]"
            />
          </div>

          {steps.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep === index;
            const isCompleted = activeStep > index;

            return (
              <TiltButton
                key={step.number}
                pressed={isActive}
                onClick={() => goTo(index)}
                className={`group relative isolate flex w-full min-w-0 flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border px-2 py-5 transition-colors duration-300 sm:flex-row sm:justify-start sm:px-5 ${
                  isActive
                    ? "border-primary/40 bg-primary/10 shadow-[0_20px_50px_#C2F52712]"
                    : "border-white/8 bg-surface hover:border-primary/25"
                }`}
              >
                {isActive && playing && !reduce && (
                  <motion.span
                    key={`progress-${activeStep}`}
                    aria-hidden="true"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{
                      duration: AUTOPLAY_MS / 1000,
                      ease: "linear",
                    }}
                    className="absolute bottom-0 left-0 h-0.5 bg-primary"
                  />
                )}

                <div
                  style={z(20)}
                  className={`flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    isActive || isCompleted
                      ? "border-primary/25 bg-primary/10 text-primary"
                      : "border-border bg-background text-muted"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <Icon size={20} strokeWidth={1.7} />
                  )}
                </div>

                <div className="text-center sm:text-left" style={z(12)}>
                  <p className="font-mono text-[9px] text-muted">
                    STEP {step.number}
                  </p>
                  <p
                    className={`mt-1 text-xs font-semibold sm:text-sm ${
                      isActive ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </TiltButton>
            );
          })}
        </div>

        {/* Main workflow */}
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 sm:mt-12">
          <div className="min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeStep}
                initial={reduce ? false : { opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduce ? 0 : -10, transition: { duration: reduce ? 0 : 0.15 } }}
                transition={{ duration: reduce ? 0 : 0.38, ease }}
              >
                <div className="relative mb-6 inline-block">
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-primary/15 blur-3xl"
                  />
                  <span className="relative font-mono text-7xl leading-none font-bold tracking-tighter text-primary/30 sm:text-8xl">
                    {currentStep.number}
                  </span>
                </div>

                <h3 className="font-display text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                  {currentStep.title}
                </h3>

                <p className="mt-5 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
                  {currentStep.description}
                </p>

                <div className="mt-8 space-y-4">
                  {currentStep.highlights.map((h, i) => (
                    <motion.div
                      key={h}
                      initial={reduce ? false : { opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: reduce ? 0 : 0.15 + i * 0.09, ease }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
                        <CheckCircle2 size={16} />
                      </div>
                      <span className="text-sm text-foreground/85">{h}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Controls */}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                aria-label="Previous workflow step"
                onClick={previousStep}
                disabled={activeStep === 0}
                className="flex size-12 items-center justify-center rounded-full border border-border bg-surface transition-colors hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={21} />
              </button>

              {activeStep < steps.length - 1 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="group flex min-h-12 items-center gap-3 rounded-full bg-primary px-6 text-sm font-bold text-background shadow-[0_4px_0_#789b16,0_10px_30px_#C2F52720] transition-transform active:translate-y-1"
                >
                  Next Step
                  <ChevronRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  />
                </button>
              ) : (
                <Link
                  to="/optimizer"
                  className="group flex min-h-12 items-center gap-3 rounded-full bg-primary px-6 text-sm font-bold text-background shadow-[0_4px_0_#789b16,0_10px_30px_#C2F52720] transition-transform active:translate-y-1"
                >
                  <Zap size={16} fill="currentColor" />
                  Start Optimizing
                  <ArrowUpRight
                    size={17}
                    className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                  />
                </Link>
              )}

              <button
                type="button"
                aria-label={playing ? "Pause autoplay" : "Play autoplay"}
                onClick={() => setPlaying((p) => !p)}
                className="flex size-12 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:border-primary/30 hover:text-primary"
              >
                {playing ? <Pause size={17} /> : <Play size={17} />}
              </button>

              <span
                aria-live="polite"
                className="ml-2 font-mono text-xs text-muted"
              >
                0{activeStep + 1} / 03
              </span>
            </div>
          </div>

          <WorkflowDashboard activeStep={activeStep} />
        </div>

        {/* Bottom panel */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.5 }}
          className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl border border-white/8 bg-surface/60 p-6 backdrop-blur-sm sm:mt-16 sm:flex-row sm:p-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
              <ShieldCheck size={23} />
            </div>
            <div>
              <h4 className="font-display font-semibold">
                Your workload. Your decisions.
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Transparent calculations and editable inputs. No black-box
                pricing estimates.
              </p>
            </div>
          </div>

          <Link
            to="/methodology"
            className="group flex shrink-0 items-center gap-2 text-sm font-medium text-primary"
          >
            Explore our methodology
            <ArrowRight
              size={16}
              className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
            />
          </Link>
        </motion.div>

        <p className="mt-5 text-center font-mono text-[10px] tracking-wider text-muted uppercase">
          Interactive workflow demonstration · Illustrative data
        </p>
      </div>

      <motion.div
        aria-hidden="true"
        initial={reduce ? false : { opacity: 0, scaleX: 0.7 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="mx-auto my-12 h-px max-w-6xl bg-linear-to-r from-transparent via-primary/20 to-transparent sm:my-16"
      />
    </section>
  );
};

export default HowItWorks;
