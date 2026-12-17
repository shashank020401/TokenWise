import type { PointerEvent } from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  ArrowUpRight,
  ChevronRight,
  House,
  Sparkles,
  Layers3,
  Calculator,
  ChartNoAxesCombined,
  ShieldCheck,
  TrendingDown,
  FileText,
  Check,
  Zap,
  Cpu,
} from "lucide-react";

import { Link } from "react-router-dom";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

type OptimizationStep = 1 | 2 | 3;

interface OptimizerHeroProps {
  currentStep?: OptimizationStep;
}

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const steps = [
  {
    number: 1,
    title: "Configure",
    description: "Define your AI workloads",
    icon: Layers3,
  },
  {
    number: 2,
    title: "Analyze",
    description: "Evaluate optimization options",
    icon: Calculator,
  },
  {
    number: 3,
    title: "Optimize",
    description: "Explore your potential savings",
    icon: ChartNoAxesCombined,
  },
];

/* ====================================================== */
/* 3D TOKEN LAYER                                         */
/* ====================================================== */

interface TokenLayerProps {
  depth: number;
  active?: boolean;
}

const TokenLayer = ({ depth, active = false }: TokenLayerProps) => {
  return (
    <div
      style={{
        transform: `translateZ(${depth}px)`,
      }}
      className={`absolute inset-0 rounded-[28px] border ${
        active
          ? "border-primary/60 bg-linear-to-br from-[#657D20] to-[#303D0D] shadow-[0_0_30px_#C2F52725]"
          : "border-[#3B4030] bg-linear-to-br from-[#292D23] to-[#10120D]"
      }`}
    >
      <div className="absolute inset-2 rounded-[22px] border border-white/5" />

      <div className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent" />

      {[
        "top-4 left-4",
        "top-4 right-4",
        "bottom-4 left-4",
        "bottom-4 right-4",
      ].map((position) => (
        <span
          key={position}
          className={`absolute size-1 rounded-full bg-primary/40 ${position}`}
        />
      ))}
    </div>
  );
};

/* ====================================================== */
/* INTERACTIVE TOKEN STACK                                */
/* ====================================================== */

const TokenStack = () => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(52);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 110,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 110,
    damping: 22,
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = (event.clientX - rect.left) / rect.width;

    const y = (event.clientY - rect.top) / rect.height;

    rotateX.set(52 - (y - 0.5) * 22);
    rotateY.set((x - 0.5) * 25);
  };

  const resetRotation = () => {
    rotateX.set(52);
    rotateY.set(0);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetRotation}
      style={{ perspective: 1100 }}
      className="relative flex h-[280px] w-full items-center justify-center"
    >
      {/* Ambient lighting */}

      <div className="pointer-events-none absolute top-1/2 left-1/2 size-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-[80px]" />

      {/* Technical grid */}

      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `
            linear-gradient(#C2F52712 1px, transparent 1px),
            linear-gradient(90deg, #C2F52712 1px, transparent 1px)
          `,
          backgroundSize: "24px 24px",
          maskImage: "radial-gradient(ellipse, black, transparent 75%)",
        }}
      />

      {/* Orbital rings */}

      <div className="absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10" />

      <div className="absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/10" />

      {/* Circuit connections */}

      <svg
        viewBox="0 0 400 280"
        fill="none"
        className="pointer-events-none absolute inset-0 size-full"
      >
        {[
          "M 0 70 H 75 L 135 130 H 200",
          "M 400 70 H 325 L 265 130 H 200",
          "M 0 210 H 75 L 135 150 H 200",
          "M 400 210 H 325 L 265 150 H 200",
        ].map((path, index) => (
          <g key={path}>
            <path d={path} stroke="#C2F527" strokeOpacity={0.12} />

            <motion.path
              d={path}
              stroke="#C2F527"
              strokeWidth={1.5}
              strokeDasharray="10 160"
              animate={
                reduceMotion ? undefined : { strokeDashoffset: [0, -170] }
              }
              transition={{
                duration: 2.5,
                delay: index * 0.15,
                repeat: 1,
                ease: "linear",
              }}
            />
          </g>
        ))}
      </svg>

      {/* 3D token architecture */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 52 : springX,
          rotateY: reduceMotion ? 0 : springY,
          rotateZ: -35,
          transformStyle: "preserve-3d",
        }}
        className="relative size-36 sm:size-40"
      >
        {/* Base platform */}

        <div
          style={{
            transform: "translateZ(-55px) scale(1.3)",
          }}
          className="absolute inset-0 rounded-[32px] border border-primary/15 bg-[#0C0E09] shadow-[0_0_45px_#C2F52710]"
        />

        {/* Stacked token layers */}

        <TokenLayer depth={-40} />
        <TokenLayer depth={-30} />
        <TokenLayer depth={-20} active />
        <TokenLayer depth={-10} />

        {/* Main token surface */}

        <div className="absolute inset-0 rounded-[28px] border border-primary/35 bg-linear-to-br from-[#303526] via-[#171A12] to-[#0B0D08] shadow-[0_0_30px_#C2F52715]">
          <div className="absolute inset-3 rounded-[20px] border border-primary/15" />

          <div className="absolute inset-6 flex items-center justify-center rounded-2xl border border-primary/20 bg-background">
            <Layers3
              size={52}
              strokeWidth={1.2}
              className="text-primary drop-shadow-[0_0_15px_#C2F52760]"
            />
          </div>

          <div className="absolute top-5 right-5 size-2 rounded-full bg-primary shadow-[0_0_12px_#C2F527]" />
        </div>

        {/* Elevated energy core */}

        <motion.div
          style={{
            transform: "translateZ(45px)",
          }}
          className="absolute inset-[35%] flex items-center justify-center rounded-xl border border-primary/30 bg-[#1E2910] shadow-[0_0_30px_#C2F52735]"
        >
          <Zap size={23} fill="currentColor" className="text-primary" />
        </motion.div>
      </motion.div>

      {/* Floating cost card */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: 15 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          delay: reduceMotion ? 0 : 0.2,
        }}
        className="pointer-events-none absolute top-5 right-1 z-20 hidden sm:block"
      >
        <div className="flex -rotate-3 items-center gap-3 rounded-xl border border-primary/20 bg-surface/95 p-3 shadow-xl backdrop-blur-xl">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
            <TrendingDown size={18} />
          </div>

          <div>
            <p className="font-mono text-[9px] text-muted uppercase">
              Cost Intelligence
            </p>

            <p className="mt-1 text-xs font-semibold">Identify savings</p>
          </div>
        </div>
      </motion.div>

      {/* Floating model card */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, x: -15 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          delay: reduceMotion ? 0 : 0.35,
        }}
        className="pointer-events-none absolute bottom-8 left-1 z-20 hidden sm:block"
      >
        <div className="flex rotate-3 items-center gap-3 rounded-xl border border-white/10 bg-surface/95 p-3 shadow-xl backdrop-blur-xl">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
            <Cpu size={18} />
          </div>

          <div>
            <p className="font-mono text-[9px] text-muted uppercase">
              Model Selection
            </p>

            <p className="mt-1 text-xs font-semibold">Quality-aware</p>
          </div>
        </div>
      </motion.div>

      {/* Technical label */}

      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.2em] text-muted uppercase">
        TokenWise Cost Intelligence
      </span>
    </div>
  );
};

/* ====================================================== */
/* OPTIMIZATION PROGRESS                                  */
/* ====================================================== */

interface ProgressProps {
  currentStep: OptimizationStep;
}

const OptimizationProgress = ({ currentStep }: ProgressProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <ol
      aria-label="Optimization progress"
      className="grid grid-cols-3 gap-2 sm:gap-4"
    >
      {steps.map((step, index) => {
        const Icon = step.icon;

        const isActive = step.number === currentStep;

        const isCompleted = step.number < currentStep;

        return (
          <motion.li
            key={step.number}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.4,
              delay: reduceMotion ? 0 : index * 0.08,
              ease,
            }}
            aria-current={isActive ? "step" : undefined}
            className={`relative isolate min-w-0 overflow-hidden rounded-2xl border p-3 transition-colors sm:p-5 ${
              isActive
                ? "border-primary/30 bg-primary/5"
                : isCompleted
                  ? "border-primary/15 bg-surface"
                  : "border-border bg-surface/60"
            }`}
          >
            {/* Active glow */}

            {isActive && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent"
              />
            )}

            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <div
                className={`flex size-9 shrink-0 items-center justify-center rounded-xl border sm:size-11 ${
                  isActive || isCompleted
                    ? "border-primary/20 bg-primary/10 text-primary"
                    : "border-border bg-background text-muted"
                }`}
              >
                {isCompleted ? (
                  <Check size={20} />
                ) : (
                  <Icon size={20} strokeWidth={1.7} />
                )}
              </div>

              <div className="min-w-0">
                <p className="font-mono text-[9px] tracking-wider text-muted sm:text-[10px]">
                  STEP 0{step.number}
                </p>

                <h3
                  className={`mt-1 text-xs font-semibold sm:text-sm ${
                    isActive ? "text-primary" : "text-foreground"
                  }`}
                >
                  {step.title}
                </h3>

                <p className="mt-1 hidden text-xs text-muted lg:block">
                  {step.description}
                </p>

                {isCompleted && <span className="sr-only">Completed</span>}
              </div>
            </div>

            {/* Progress indicator */}

            <div className="mt-4 h-0.5 overflow-hidden rounded-full bg-white/5">
              <motion.div
                initial={false}
                animate={{
                  width: isActive || isCompleted ? "100%" : "0%",
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                }}
                className="h-full rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
              />
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
};

/* ====================================================== */
/* MAIN OPTIMIZER HERO                                    */
/* ====================================================== */

const OptimizerHero = ({ currentStep = 1 }: OptimizerHeroProps) => {
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const spotlight = useMotionTemplate`
    radial-gradient(
      450px circle at ${mouseX}px ${mouseY}px,
      #C2F52710,
      transparent 80%
    )
  `;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  return (
    <header className="relative mx-auto max-w-[1440px] px-4 pt-6 sm:px-6 sm:pt-8 lg:px-10">
      {/* Breadcrumb */}

      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-2 text-xs"
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted transition-colors hover:text-primary"
        >
          <House size={16} aria-hidden="true" />
          Home
        </Link>

        <ChevronRight size={15} className="text-muted" />

        <span
          aria-current="page"
          className="inline-flex items-center gap-2 text-primary"
        >
          <Calculator size={16} aria-hidden="true" />
          Optimizer
        </span>
      </nav>

      {/* Main hero panel */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          ease,
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => {
          mouseX.set(-500);
          mouseY.set(-500);
        }}
        className="relative isolate overflow-hidden rounded-[28px] border border-white/10 bg-surface/70 sm:rounded-[32px]"
      >
        {/* Interactive spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10"
        />

        {/* Top neon reflection */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent"
        />

        {/* Background grid */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(90deg,transparent,black)]"
        />

        {/* Ambient lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 size-96 rounded-full bg-primary/5 blur-[120px]"
        />

        <div className="grid items-center gap-4 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr] lg:px-10 lg:py-8">
          {/* Left — Workspace introduction */}

          <div className="relative min-w-0">
            {/* Badge */}

            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-2">
              <Sparkles size={14} className="text-primary" />

              <span className="font-mono text-[10px] tracking-[0.12em] text-primary uppercase">
                Optimization Workspace
              </span>
            </div>

            {/* Heading */}

            <h1 className="mt-5 font-display text-[clamp(2.3rem,4.5vw,4rem)] leading-[1.08] font-bold tracking-[-0.055em]">
              Optimize your
              <span className="block bg-linear-to-b from-[#E5FF96] via-primary to-[#94BF1A] bg-clip-text text-transparent">
                AI spending.
              </span>
            </h1>

            {/* Description */}

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              Configure your AI workloads, compare model costs and discover
              actionable optimization opportunities — all in one workspace.
            </p>

            {/* Methodology action */}

            <Link
              to="/methodology"
              className="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-background/60 px-4 text-xs font-medium text-foreground transition-colors hover:border-primary/30 hover:text-primary"
            >
              <FileText size={16} className="text-primary" />
              View Methodology
              <ArrowUpRight
                size={14}
                className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
              />
            </Link>

            {/* Trust indicators */}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
              <span className="flex items-center gap-2 text-xs text-muted">
                <ShieldCheck size={15} className="text-primary" />
                No account required
              </span>

              <span className="flex items-center gap-2 text-xs text-muted">
                <Calculator size={15} className="text-primary" />
                Transparent estimates
              </span>
            </div>
          </div>

          {/* Right — Interactive 3D token stack */}

          <div className="hidden min-w-0 lg:block">
            <TokenStack />
          </div>
        </div>

        {/* Bottom workspace information */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 bg-background/40 px-6 py-3.5 sm:px-8">
          <div className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]" />

            <span className="font-mono text-[9px] tracking-wider text-muted uppercase">
              LLM Cost Optimization
            </span>
          </div>

          <span className="font-mono text-[9px] tracking-wider text-primary uppercase">
            Spend Less. Build More.
          </span>
        </div>
      </motion.div>

      {/* Workflow progress */}

      <div className="mt-6">
        <OptimizationProgress currentStep={currentStep} />
      </div>
    </header>
  );
};

export default OptimizerHero;
