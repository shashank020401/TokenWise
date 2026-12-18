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
  ArrowRight,
  TrendingDown,
  ShieldCheck,
  Layers3,
  Cpu,
  Database,
  GitBranch,
  Zap,
  Check,
  Activity,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

import { Link } from "react-router-dom";

/* ====================================================== */
/* ANIMATION CONFIGURATION                                */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

/* ====================================================== */
/* FLOATING INFORMATION CARD                              */
/* ====================================================== */

interface FloatingCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  className?: string;
  delay?: number;
  rotation?: number;
}

const FloatingCard = ({
  icon: Icon,
  label,
  value,
  className = "",
  delay = 0,
  rotation = 0,
}: FloatingCardProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20, scale: 0.9 }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{ once: true }}
      transition={{
        duration: reduceMotion ? 0 : 0.7,
        delay: reduceMotion ? 0 : delay,
        ease,
      }}
      className={`pointer-events-none absolute z-30 ${className}`}
    >
      <motion.div
        animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
        transition={{
          duration: 3,
          delay,
          repeat: 1,
          ease: "easeInOut",
        }}
        style={{ rotate: rotation }}
        className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-white/10 bg-[#141417]/95 px-4 py-3 shadow-[0_15px_40px_#00000070] backdrop-blur-xl"
      >
        {/* Metallic reflection */}

        <div className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent" />

        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/8 text-primary">
          <Icon size={19} strokeWidth={1.6} />
        </div>

        <div>
          <p className="whitespace-nowrap font-mono text-[9px] tracking-wider text-muted uppercase">
            {label}
          </p>

          <p className="mt-1 whitespace-nowrap text-xs font-semibold text-foreground">
            {value}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ====================================================== */
/* CIRCUIT BOARD CONNECTIONS                              */
/* ====================================================== */

const CircuitBoard = () => {
  const reduceMotion = useReducedMotion();

  const paths = [
    "M 0 110 H 90 L 145 165 H 240",
    "M 0 280 H 100 L 155 225 H 240",
    "M 110 0 V 65 L 200 155 V 200",
    "M 410 0 V 65 L 320 155 V 200",
    "M 520 110 H 430 L 375 165 H 280",
    "M 520 280 H 420 L 365 225 H 280",
    "M 110 400 V 335 L 200 245",
    "M 410 400 V 335 L 320 245",
  ];

  return (
    <svg
      viewBox="0 0 520 400"
      fill="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      {paths.map((path, index) => (
        <g key={path}>
          {/* Base connection */}

          <path
            d={path}
            stroke="#C2F527"
            strokeOpacity={0.12}
            strokeWidth={1}
          />

          {/* Animated data flow */}

          <motion.path
            d={path}
            stroke="#C2F527"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeDasharray="12 180"
            initial={{ strokeDashoffset: 0 }}
            animate={reduceMotion ? undefined : { strokeDashoffset: -192 }}
            transition={{
              duration: 3,
              delay: index * 0.15,
              repeat: 1,
              ease: "linear",
            }}
            opacity={0.8}
          />
        </g>
      ))}

      {/* Circuit connection nodes */}

      {[
        [90, 110],
        [100, 280],
        [430, 110],
        [420, 280],
        [110, 65],
        [410, 65],
        [110, 335],
        [410, 335],
      ].map(([x, y], index) => (
        <g key={index}>
          <circle cx={x} cy={y} r={6} fill="#C2F527" fillOpacity={0.05} />

          <circle cx={x} cy={y} r={2} fill="#C2F527" fillOpacity={0.7} />
        </g>
      ))}
    </svg>
  );
};

/* ====================================================== */
/* 3D PROCESSOR LAYER                                     */
/* ====================================================== */

interface ProcessorLayerProps {
  depth: number;
  className?: string;
}

const ProcessorLayer = ({ depth, className = "" }: ProcessorLayerProps) => {
  return (
    <div
      style={{
        transform: `translateZ(${depth}px)`,
      }}
      className={`absolute inset-0 rounded-[30px] border ${className}`}
    >
      {/* Processor corner details */}

      {[
        "top-3 left-3",
        "top-3 right-3",
        "bottom-3 left-3",
        "bottom-3 right-3",
      ].map((position) => (
        <span
          key={position}
          className={`absolute size-1.5 rounded-full border border-primary/30 bg-background ${position}`}
        />
      ))}
    </div>
  );
};

/* ====================================================== */
/* INTERACTIVE 3D OPTIMIZATION PROCESSOR                  */
/* ====================================================== */

const OptimizationProcessor = () => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(48);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 100,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 100,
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

    rotateX.set(48 - (y - 0.5) * 22);
    rotateY.set((x - 0.5) * 25);
  };

  const resetRotation = () => {
    rotateX.set(48);
    rotateY.set(0);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetRotation}
      style={{ perspective: 1200 }}
      className="relative isolate flex h-[340px] w-full min-w-0 items-center justify-center sm:h-[440px] lg:h-[500px]"
    >
      {/* Ambient glow */}

      <div className="pointer-events-none absolute top-1/2 left-1/2 size-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/12 blur-[90px] sm:size-80" />

      {/* Technical background grid */}

      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: `
            linear-gradient(#C2F52712 1px, transparent 1px),
            linear-gradient(90deg, #C2F52712 1px, transparent 1px)
          `,
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse, black, transparent 75%)",
        }}
      />

      <CircuitBoard />

      {/* Outer technical rings */}

      <div className="pointer-events-none absolute top-1/2 left-1/2 size-60 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10 sm:size-[340px]" />

      <div className="pointer-events-none absolute top-1/2 left-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/10 sm:size-[390px]" />

      {/* Processor platform */}

      <motion.div
        style={{
          rotateX: reduceMotion ? 48 : springX,
          rotateY: reduceMotion ? 0 : springY,
          rotateZ: -35,
          transformStyle: "preserve-3d",
        }}
        className="relative size-44 sm:size-56"
      >
        {/* Ground platform */}

        <div
          style={{
            transform: "translateZ(-65px) scale(1.25)",
          }}
          className="absolute inset-0 rounded-[36px] border border-primary/10 bg-[#0D0E0A] shadow-[0_0_60px_#C2F52710]"
        />

        {/* Lower metallic processor layers */}

        <ProcessorLayer depth={-42} className="border-[#34382B] bg-[#171914]" />

        <ProcessorLayer depth={-36} className="border-[#3C422D] bg-[#20231A]" />

        <ProcessorLayer
          depth={-30}
          className="border-primary/20 bg-[#24291A]"
        />

        {/* Illuminated energy layer */}

        <ProcessorLayer
          depth={-24}
          className="border-primary/60 bg-[#536B10] shadow-[0_0_25px_#C2F52730]"
        />

        {/* Upper metallic layers */}

        <ProcessorLayer depth={-18} className="border-[#454C32] bg-[#24271E]" />

        <ProcessorLayer
          depth={-12}
          className="border-primary/20 bg-[#191C14]"
        />

        <ProcessorLayer depth={-6} className="border-white/10 bg-[#20231A]" />

        {/* Main processor surface */}

        <div
          style={{
            transform: "translateZ(0px)",
          }}
          className="absolute inset-0 rounded-[30px] border border-primary/35 bg-linear-to-br from-[#303526] via-[#151811] to-[#0B0D08] shadow-[inset_0_0_25px_#C2F52708,0_0_30px_#C2F52715]"
        >
          {/* Processor border details */}

          <div className="absolute inset-3 rounded-[23px] border border-primary/15" />

          <div className="absolute inset-5 rounded-[19px] border border-white/5" />

          {/* Processor pins */}

          {Array.from({ length: 8 }, (_, index) => (
            <div key={index}>
              <span
                style={{
                  left: `${16 + index * 9.5}%`,
                }}
                className="absolute -top-2 h-3 w-1.5 rounded-sm bg-linear-to-b from-primary/70 to-[#526615]"
              />

              <span
                style={{
                  left: `${16 + index * 9.5}%`,
                }}
                className="absolute -bottom-2 h-3 w-1.5 rounded-sm bg-linear-to-t from-primary/70 to-[#526615]"
              />

              <span
                style={{
                  top: `${16 + index * 9.5}%`,
                }}
                className="absolute -left-2 h-1.5 w-3 rounded-sm bg-linear-to-r from-primary/70 to-[#526615]"
              />

              <span
                style={{
                  top: `${16 + index * 9.5}%`,
                }}
                className="absolute -right-2 h-1.5 w-3 rounded-sm bg-linear-to-l from-primary/70 to-[#526615]"
              />
            </div>
          ))}

          {/* Center chip */}

          <div className="absolute inset-[24%] flex items-center justify-center rounded-2xl border border-primary/30 bg-background shadow-[0_0_35px_#C2F52715]">
            <div className="absolute inset-2 rounded-xl border border-primary/10" />

            <Layers3
              strokeWidth={1.2}
              className="size-12 text-primary drop-shadow-[0_0_15px_#C2F52770] sm:size-16"
            />
          </div>

          {/* Corner nodes */}

          {[
            "top-5 left-5",
            "top-5 right-5",
            "bottom-5 left-5",
            "bottom-5 right-5",
          ].map((position) => (
            <span
              key={position}
              className={`absolute size-1.5 rounded-full bg-primary/70 shadow-[0_0_10px_#C2F527] ${position}`}
            />
          ))}
        </div>

        {/* Floating energy core */}

        <motion.div
          style={{
            transform: "translateZ(45px)",
          }}
          className="absolute inset-[33%] flex items-center justify-center rounded-xl border border-primary/30 bg-primary/10 shadow-[0_0_40px_#C2F52720]"
        >
          <Zap
            size={26}
            fill="currentColor"
            className="text-primary drop-shadow-[0_0_10px_#C2F527]"
          />
        </motion.div>
      </motion.div>

      {/* Floating UI cards */}

      <FloatingCard
        icon={TrendingDown}
        label="Cost analysis"
        value="Identify savings"
        rotation={-5}
        delay={0.15}
        className="top-8 right-0 hidden sm:block"
      />

      <FloatingCard
        icon={Database}
        label="Prompt caching"
        value="Reduce repetition"
        rotation={5}
        delay={0.3}
        className="bottom-16 left-0 hidden sm:block"
      />

      <FloatingCard
        icon={GitBranch}
        label="Smart routing"
        value="Model efficiency"
        rotation={-4}
        delay={0.45}
        className="right-0 bottom-8 hidden lg:block"
      />

      {/* Floating particles */}

      {[
        { top: "16%", left: "30%" },
        { top: "28%", left: "85%" },
        { top: "75%", left: "20%" },
        { top: "60%", left: "90%" },
        { top: "85%", left: "65%" },
        { top: "12%", left: "65%" },
      ].map((position, index) => (
        <motion.span
          key={index}
          style={position}
          animate={
            reduceMotion
              ? undefined
              : {
                  opacity: [0.3, 1, 0.3],
                  y: [0, -8, 0],
                }
          }
          transition={{
            duration: 2.5,
            delay: index * 0.2,
            repeat: 1,
          }}
          className="absolute size-1 rounded-full bg-primary shadow-[0_0_12px_#C2F527]"
        />
      ))}

      {/* Technical scene label */}

      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.2em] text-muted uppercase">
        TokenWise Optimization Engine
      </div>
    </div>
  );
};

/* ====================================================== */
/* PLATFORM INDICATORS                                    */
/* ====================================================== */

const indicators = [
  {
    icon: Cpu,
    value: "06",
    label: "AI Providers",
  },
  {
    icon: Layers3,
    value: "05",
    label: "Optimization Strategies",
  },
  {
    icon: ShieldCheck,
    value: "Free",
    label: "No Account Required",
  },
];

/* ====================================================== */
/* MAIN CTA SECTION                                       */
/* ====================================================== */

const CTA = () => {
  const reduceMotion = useReducedMotion();

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const spotlight = useMotionTemplate`
    radial-gradient(
      500px circle at ${mouseX}px ${mouseY}px,
      #C2F5270D,
      transparent 80%
    )
  `;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const resetSpotlight = () => {
    mouseX.set(-500);
    mouseY.set(-500);
  };

  return (
    <section
      id="cta"
      aria-labelledby="cta-heading"
      className="relative isolate scroll-mt-28 overflow-hidden pb-16 sm:pb-20"
    >
      {/* Section ambient background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute top-1/2 left-1/2 h-96 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[150px]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{
            once: true,
            amount: 0.1,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.7,
            ease,
          }}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetSpotlight}
          className="relative isolate overflow-hidden rounded-[32px] border border-white/10 bg-[#10110E] shadow-[0_25px_100px_#00000050] sm:rounded-[40px]"
        >
          {/* Interactive lighting */}

          <motion.div
            aria-hidden="true"
            style={{
              background: spotlight,
            }}
            className="pointer-events-none absolute inset-0 -z-10"
          />

          {/* Top metallic reflection */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent"
          />

          {/* Right ambient glow */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 size-[500px] rounded-full bg-primary/5 blur-[130px]"
          />

          {/* Background texture */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(90deg,transparent,black)]"
          />

          {/* Main content */}

          <div className="grid items-center gap-6 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1fr_1fr] lg:gap-10 lg:px-14 lg:py-16">
            {/* LEFT — CTA CONTENT */}

            <div className="relative z-10 min-w-0">
              {/* Premium badge */}

              <motion.div
                initial={reduceMotion ? false : { opacity: 0, x: -15 }}
                whileInView={{
                  opacity: 1,
                  x: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.5,
                }}
                className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-2"
              >
                <span className="relative flex size-2">
                  <span className="absolute inset-0 rounded-full bg-primary/40 blur-[3px]" />

                  <span className="relative size-2 rounded-full bg-primary" />
                </span>

                <span className="font-mono text-[10px] tracking-[0.15em] text-primary uppercase">
                  Built for the AI economy
                </span>
              </motion.div>

              {/* Main heading */}

              <motion.h2
                id="cta-heading"
                initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.6,
                  ease,
                }}
                className="mt-7 font-display text-[clamp(2.8rem,5.5vw,5.2rem)] leading-[1.02] font-bold tracking-[-0.06em]"
              >
                Spend Less.
                <span className="mt-1 block bg-linear-to-b from-[#E5FF96] via-primary to-[#94BF1A] bg-clip-text text-transparent">
                  Build More.
                </span>
              </motion.h2>

              {/* Supporting description */}

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 15 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{ once: true }}
                transition={{
                  duration: reduceMotion ? 0 : 0.5,
                  delay: reduceMotion ? 0 : 0.1,
                }}
                className="mt-6 max-w-md text-sm leading-[1.85] text-muted sm:text-base"
              >
                Your AI infrastructure should accelerate innovation, not drain
                your budget. Discover cost-saving opportunities and make every
                token work smarter.
              </motion.p>

              {/* Key benefits */}

              <div className="mt-7 space-y-3">
                {[
                  "Understand your actual AI cost drivers",
                  "Discover quality-aware model alternatives",
                  "Get transparent, actionable savings estimates",
                ].map((benefit, index) => (
                  <motion.div
                    key={benefit}
                    initial={reduceMotion ? false : { opacity: 0, x: -10 }}
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{ once: true }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.4,
                      delay: reduceMotion ? 0 : index * 0.08,
                    }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex size-6 shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary/8 text-primary">
                      <Check size={13} strokeWidth={2.5} />
                    </div>

                    <span className="text-sm text-foreground/80">
                      {benefit}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Primary and secondary actions */}

              <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {/* Primary CTA */}

                <motion.div
                  whileHover={reduceMotion ? undefined : { y: -3 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                >
                  <Link
                    to="/optimizer"
                    className="group relative isolate inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl border border-primary bg-primary px-6 text-sm font-bold text-background shadow-[0_4px_0_#789B16,0_10px_35px_#C2F52720] transition-shadow hover:shadow-[0_4px_0_#789B16,0_10px_45px_#C2F52740]"
                  >
                    {/* Button shine */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-linear-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
                    />
                    <Zap size={18} fill="currentColor" />
                    Optimize My Costs
                    <ArrowUpRight
                      size={18}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </Link>
                </motion.div>

                {/* Secondary CTA */}

                <Link
                  to="/methodology"
                  className="group inline-flex min-h-14 items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/3 px-6 text-sm font-medium text-foreground transition-colors hover:border-primary/30 hover:text-primary"
                >
                  How It Works
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                  />
                </Link>
              </div>

              {/* Trust note */}

              <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck size={14} className="text-primary" />
                  No sign-up required
                </span>

                <span
                  aria-hidden="true"
                  className="hidden size-1 rounded-full bg-muted/50 sm:block"
                />

                <span className="flex items-center gap-1.5 text-xs text-muted">
                  <Sparkles size={14} className="text-primary" />
                  Free cost analysis
                </span>
              </div>
            </div>

            {/* RIGHT — INTERACTIVE 3D SCENE */}

            <motion.div
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.92,
                    }
              }
              whileInView={{
                opacity: 1,
                scale: 1,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.8,
                ease,
              }}
              className="relative min-w-0"
            >
              <OptimizationProcessor />
            </motion.div>
          </div>

          {/* Platform indicators */}

          <div className="relative grid grid-cols-1 border-t border-white/8 bg-background/40 sm:grid-cols-3">
            {indicators.map(({ icon: Icon, value, label }, index) => (
              <div
                key={label}
                className={`group flex items-center gap-4 px-6 py-6 transition-colors hover:bg-primary/3 sm:px-8 ${
                  index !== 0
                    ? "border-t border-white/8 sm:border-t-0 sm:border-l"
                    : ""
                }`}
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary transition-shadow group-hover:shadow-[0_0_25px_#C2F52715]">
                  <Icon size={22} strokeWidth={1.5} />
                </div>

                <div>
                  <p className="font-display text-2xl font-semibold tracking-tight text-foreground">
                    {value}
                  </p>

                  <p className="mt-1 text-xs text-muted">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Technical status bar */}

          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/5 bg-background/60 px-6 py-4 sm:justify-between sm:px-8">
            <div className="flex items-center gap-2">
              <Activity size={13} className="text-primary" />

              <span className="font-mono text-[9px] tracking-wider text-muted uppercase">
                Intelligent cost optimization
              </span>
            </div>

            <span className="font-mono text-[9px] tracking-wider text-primary/80 uppercase">
              Every token counts.
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTA;
