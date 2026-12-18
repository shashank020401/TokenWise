import type { PointerEvent, ReactNode } from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Cpu,
  Database,
  Layers3,
  GitBranch,
  Coins,
  Zap,
  Check,
  Terminal,
  Box,
  Network,
  ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";

/* ---------------------------------- */
/* Animation Configuration            */
/* ---------------------------------- */

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------- */
/* Interactive 3D Feature Card        */
/* ---------------------------------- */

interface FeatureCardProps {
  children: ReactNode;
  className?: string;
  index: number;
}

const FeatureCard = ({ children, className = "", index }: FeatureCardProps) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);

  const springX = useSpring(rotateX, {
    stiffness: 150,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 150,
    damping: 22,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      350px circle at ${mouseX}px ${mouseY}px,
      #C2F52715,
      transparent 80%
    )
  `;

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(-(y / rect.height - 0.5) * 8);
    rotateY.set((x / rect.width - 0.5) * 8);
  };

  const resetCard = () => {
    rotateX.set(0);
    rotateY.set(0);

    mouseX.set(-400);
    mouseY.set(-400);
  };

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: reduceMotion ? 0 : 0.6,
        delay: reduceMotion ? 0 : index * 0.06,
        ease,
      }}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetCard}
      style={{ perspective: 1200 }}
      className={`min-w-0 ${className}`}
    >
      <motion.article
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="group relative isolate flex h-full min-h-[340px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-surface/80 p-6 shadow-[0_15px_45px_#00000030] transition-colors duration-500 hover:border-primary/30 sm:p-8"
      >
        {/* Interactive Spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10"
        />

        {/* Metallic Highlight */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent transition-colors duration-500 group-hover:via-primary/70"
        />

        {/* Ambient Lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -bottom-20 size-64 rounded-full bg-primary/5 opacity-0 blur-[90px] transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Background Grid */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:20px_20px] [mask-image:linear-gradient(transparent,black)]"
        />

        {children}
      </motion.article>
    </motion.div>
  );
};

/* ---------------------------------- */
/* Feature Header                     */
/* ---------------------------------- */

interface FeatureHeaderProps {
  icon: typeof Cpu;
  number: string;
  title: string;
  description: string;
}

const FeatureHeader = ({
  icon: Icon,
  number,
  title,
  description,
}: FeatureHeaderProps) => {
  return (
    <div className="relative z-10">
      <div className="mb-5 flex items-center justify-between">
        <div className="relative flex size-12 items-center justify-center rounded-2xl border border-primary/20 bg-primary/8 text-primary shadow-[0_5px_0_#00000030] transition-shadow duration-500 group-hover:shadow-[0_0_25px_#C2F52725]">
          <Icon size={23} strokeWidth={1.7} />
        </div>

        <span className="font-mono text-xs tracking-widest text-muted">
          / {number}
        </span>
      </div>

      <h3 className="font-display text-2xl font-semibold tracking-tight transition-colors duration-300 group-hover:text-primary">
        {title}
      </h3>

      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        {description}
      </p>
    </div>
  );
};

/* ---------------------------------- */
/* 01 — AI Workload Visualization     */
/* ---------------------------------- */

const AIVisualization = () => {
  const reduceMotion = useReducedMotion();

  const fields = [
    { label: "Provider", value: "Google" },
    { label: "Requests", value: "50,000 / mo" },
    { label: "Task", value: "Customer support" },
    { label: "Model", value: "Needs review" },
  ];

  return (
    <div
      aria-hidden="true"
      className="relative mt-7 grid flex-1 items-center gap-4 md:grid-cols-[1fr_auto_1fr]"
    >
      {/* Natural Language Input */}

      <div className="rounded-2xl border border-white/10 bg-background/80 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Terminal size={14} className="text-primary" />

          <span className="font-mono text-[10px] text-muted">
            NATURAL LANGUAGE
          </span>
        </div>

        <p className="text-xs leading-relaxed text-foreground/80">
          "We use Gemini for customer support with around 50,000 monthly
          requests."
        </p>

        <motion.span
          animate={reduceMotion ? undefined : { opacity: [1, 0.2, 1] }}
          transition={{
            duration: 1.2,
            repeat: Infinity,
          }}
          className="mt-2 block h-3 w-1 rounded-full bg-primary"
        />
      </div>

      {/* AI Processing Node */}

      <div className="flex items-center justify-center">
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -5, 0] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative flex size-12 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary shadow-[0_0_30px_#C2F52720]"
        >
          <Sparkles size={22} />

          <span className="absolute -inset-2 rounded-2xl border border-primary/10" />
        </motion.div>
      </div>

      {/* Structured Output */}

      <div className="space-y-2 rounded-2xl border border-primary/15 bg-background/80 p-4">
        <div className="mb-3 flex items-center gap-2">
          <Check size={14} className="text-primary" />

          <span className="font-mono text-[10px] text-primary">
            EXTRACTED WORKLOAD
          </span>
        </div>

        {fields.map((field, index) => (
          <motion.div
            key={field.label}
            initial={reduceMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{
              delay: reduceMotion ? 0 : index * 0.12,
            }}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-white/3 px-3 py-2"
          >
            <span className="text-[10px] text-muted">{field.label}</span>

            <span className="font-mono text-[10px] text-primary">
              {field.value}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 02 — Model Selection Visualization */
/* ---------------------------------- */

const ModelVisualization = () => {
  const reduceMotion = useReducedMotion();

  const tiers = [
    {
      name: "Flagship",
      width: "100%",
      color: "bg-zinc-600",
    },
    {
      name: "Balanced",
      width: "45%",
      color: "bg-primary/65",
    },
    {
      name: "Efficient",
      width: "18%",
      color: "bg-primary",
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="mt-8 flex flex-1 flex-col justify-center space-y-5"
    >
      {tiers.map((tier, index) => (
        <div key={tier.name}>
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs text-muted">{tier.name}</span>

            {index === 2 && (
              <ArrowDownRight size={15} className="text-primary" />
            )}
          </div>

          <div className="h-5 overflow-hidden rounded-md border border-white/5 bg-background">
            <motion.div
              initial={{
                width: reduceMotion ? tier.width : 0,
              }}
              whileInView={{ width: tier.width }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 1,
                delay: reduceMotion ? 0 : index * 0.15,
                ease,
              }}
              className={`h-full rounded-md ${tier.color}`}
            />
          </div>
        </div>
      ))}

      <div className="flex items-center gap-2 font-mono text-[10px] text-primary">
        <ShieldCheck size={13} />
        QUALITY-AWARE SELECTION
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 03 — Prompt Caching Visualization  */
/* ---------------------------------- */

const CachingVisualization = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mt-8 flex min-h-36 flex-1 items-center justify-center gap-4"
    >
      {/* Repeated Requests */}

      <div className="flex flex-col gap-2">
        {[0, 1, 2].map((item) => (
          <motion.div
            key={item}
            animate={reduceMotion ? undefined : { opacity: [0.4, 1, 0.4] }}
            transition={{
              duration: 2.5,
              delay: item * 0.3,
              repeat: Infinity,
            }}
            className="flex items-center gap-2 rounded-lg border border-white/10 bg-background px-3 py-2"
          >
            <Terminal size={12} className="text-muted" />

            <span className="font-mono text-[9px] text-muted">PROMPT</span>
          </motion.div>
        ))}
      </div>

      <ArrowRight size={18} className="shrink-0 text-primary" />

      {/* Cache Database */}

      <div className="relative flex flex-col items-center">
        <div className="absolute size-24 rounded-full bg-primary/10 blur-2xl" />

        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="relative flex size-20 items-center justify-center rounded-2xl border border-primary/30 bg-linear-to-br from-primary/15 to-background text-primary shadow-[0_8px_0_#00000040,0_0_30px_#C2F52715]"
        >
          <Database size={36} strokeWidth={1.3} />

          <span className="absolute top-2 right-2 size-1.5 rounded-full bg-primary" />
        </motion.div>

        <span className="mt-4 font-mono text-[10px] text-primary">
          CACHE HIT
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 04 — Batch Processing              */
/* ---------------------------------- */

const BatchVisualization = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mt-8 flex flex-1 items-center justify-center"
    >
      <div className="relative grid grid-cols-4 gap-2">
        {Array.from({ length: 12 }, (_, index) => (
          <motion.div
            key={index}
            animate={
              reduceMotion
                ? undefined
                : {
                    opacity: [0.45, 1, 0.45],
                    y: [0, -3, 0],
                  }
            }
            transition={{
              duration: 3,
              delay: index * 0.12,
              repeat: Infinity,
            }}
            className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary sm:size-10"
          >
            <Box size={17} strokeWidth={1.5} />
          </motion.div>
        ))}
      </div>

      <div className="mx-4">
        <ArrowRight size={20} className="text-primary" />
      </div>

      <div className="relative flex flex-col items-center">
        <div className="absolute size-24 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative flex size-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary shadow-[0_5px_0_#00000050]">
          <Layers3 size={30} strokeWidth={1.5} />
        </div>

        <span className="mt-3 font-mono text-[9px] text-primary">
          BATCH JOB
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* 05 — Intelligent Routing           */
/* ---------------------------------- */

const RoutingVisualization = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mt-7 flex flex-1 items-center justify-center"
    >
      <svg
        viewBox="0 0 340 180"
        className="w-full max-w-[340px] overflow-visible"
        fill="none"
      >
        <defs>
          <linearGradient id="routing-gradient">
            <stop stopColor="#C2F527" stopOpacity="0.2" />

            <stop offset="1" stopColor="#C2F527" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Connection Paths */}

        {[
          "M 75 90 C 140 90, 140 30, 240 30",
          "M 75 90 C 140 90, 140 90, 240 90",
          "M 75 90 C 140 90, 140 150, 240 150",
        ].map((path, index) => (
          <motion.path
            key={path}
            d={path}
            stroke="url(#routing-gradient)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
            animate={reduceMotion ? undefined : { strokeDashoffset: [0, -20] }}
            transition={{
              duration: 2,
              delay: index * 0.2,
              repeat: Infinity,
              ease: "linear",
            }}
          />
        ))}

        {/* Routing Engine */}

        <rect
          x="5"
          y="60"
          width="70"
          height="60"
          rx="14"
          fill="#141417"
          stroke="#C2F527"
          strokeOpacity="0.4"
        />

        <text
          x="40"
          y="87"
          textAnchor="middle"
          fill="#C2F527"
          fontSize="10"
          fontFamily="monospace"
        >
          SMART
        </text>

        <text
          x="40"
          y="101"
          textAnchor="middle"
          fill="#C2F527"
          fontSize="10"
          fontFamily="monospace"
        >
          ROUTER
        </text>

        {/* Model Destinations */}

        {[
          { y: 10, label: "Flagship" },
          { y: 70, label: "Balanced" },
          { y: 130, label: "Efficient" },
        ].map((node) => (
          <g key={node.label}>
            <rect
              x="240"
              y={node.y}
              width="95"
              height="40"
              rx="10"
              fill="#141417"
              stroke="#C2F527"
              strokeOpacity="0.25"
            />

            <circle cx="253" cy={node.y + 20} r="3" fill="#C2F527" />

            <text
              x="290"
              y={node.y + 24}
              textAnchor="middle"
              fill="#FAFAFA"
              fontSize="10"
              fontFamily="monospace"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};

/* ---------------------------------- */
/* 06 — Committed Capacity            */
/* ---------------------------------- */

const CapacityVisualization = () => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative mt-7 flex flex-1 flex-col items-center justify-center"
    >
      <div className="relative flex size-36 items-center justify-center">
        {/* Ambient Glow */}

        <div className="absolute inset-5 rounded-full bg-primary/15 blur-2xl" />

        {/* Progress Ring */}

        <svg
          viewBox="0 0 140 140"
          className="absolute inset-0 size-full -rotate-90"
        >
          <circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="#27272A"
            strokeWidth="5"
          />

          <motion.circle
            cx="70"
            cy="70"
            r="60"
            fill="none"
            stroke="#C2F527"
            strokeWidth="5"
            strokeLinecap="round"
            initial={{
              pathLength: reduceMotion ? 0.2 : 0,
            }}
            whileInView={{ pathLength: 0.2 }}
            viewport={{ once: true }}
            transition={{
              duration: reduceMotion ? 0 : 1.5,
              ease,
            }}
          />
        </svg>

        <div className="relative text-center">
          <span className="font-mono text-4xl font-bold tracking-tighter text-primary">
            20%
          </span>

          <p className="mt-1 font-mono text-[9px] text-muted">
            ASSUMED DISCOUNT
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
        <Coins size={13} className="text-primary" />

        <span className="font-mono text-[10px] text-primary">
          COMMITTED CAPACITY
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Main Features Section              */
/* ---------------------------------- */

const Features = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative isolate scroll-mt-28 overflow-hidden pt-8 sm:pt-12"
    >
      {/* Global Section Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute top-0 left-1/2 h-100 w-3/4 -translate-x-1/2 rounded-full bg-primary/5 blur-[150px]" />

        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse,black,transparent_80%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Section Heading */}

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.6,
            ease,
          }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
            <Zap size={14} className="text-primary" />

            <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
              Intelligent Optimization
            </span>
          </div>

          <h2
            id="features-heading"
            className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.045em] sm:text-5xl lg:text-6xl"
          >
            Everything you need.
            <br />
            <span className="text-primary">Nothing you overpay for.</span>
          </h2>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
            Six powerful capabilities designed to help you understand your AI
            workload, discover cost-saving opportunities and make smarter
            infrastructure decisions.
          </p>
        </motion.div>

        {/* Interactive Bento Grid */}

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 sm:mt-12">
          {/* 01 — AI Workload Input */}

          <FeatureCard index={0} className="lg:col-span-2">
            <FeatureHeader
              icon={Sparkles}
              number="01"
              title="Describe it. We'll structure it."
              description="Describe your AI workload in plain English and turn it into structured, editable inputs ready for cost analysis."
            />

            <AIVisualization />
          </FeatureCard>

          {/* 02 — Model Selection */}

          <FeatureCard index={1}>
            <FeatureHeader
              icon={Cpu}
              number="02"
              title="Smarter model selection"
              description="Discover lower-cost alternatives that match your workload's quality and capability requirements."
            />

            <ModelVisualization />
          </FeatureCard>

          {/* 03 — Prompt Caching */}

          <FeatureCard index={2}>
            <FeatureHeader
              icon={Database}
              number="03"
              title="Intelligent prompt caching"
              description="Identify reusable prompt content and estimate potential savings using supported provider caching rates."
            />

            <CachingVisualization />
          </FeatureCard>

          {/* 04 — Batch Processing */}

          <FeatureCard index={3}>
            <FeatureHeader
              icon={Layers3}
              number="04"
              title="Batch processing"
              description="Identify non-urgent requests that could benefit from discounted asynchronous batch processing."
            />

            <BatchVisualization />
          </FeatureCard>

          {/* 05 — Intelligent Routing */}

          <FeatureCard index={4}>
            <FeatureHeader
              icon={GitBranch}
              number="05"
              title="Intelligent model routing"
              description="Explore how distributing simple and complex tasks across suitable model tiers can reduce overall spending."
            />

            <RoutingVisualization />
          </FeatureCard>

          {/* 06 — Committed Capacity */}

          <FeatureCard index={5} className="md:col-span-2 lg:col-span-3">
            <div className="grid h-full items-center gap-8 md:grid-cols-[1.2fr_1fr]">
              <div>
                <FeatureHeader
                  icon={Coins}
                  number="06"
                  title="Committed capacity savings"
                  description="Explore potential long-term savings through committed AI capacity using the assumed Meterline discount scenario."
                />

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    "Predictable spending",
                    "Volume planning",
                    "Long-term efficiency",
                  ].map((item) => (
                    <span
                      key={item}
                      className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-background/60 px-3 py-2 text-xs text-muted"
                    >
                      <Check size={13} className="text-primary" />

                      {item}
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-xs leading-relaxed text-muted">
                  The 20% discount is an illustrative assignment assumption, not
                  a verified commercial offer.
                </p>
              </div>

              <CapacityVisualization />
            </div>
          </FeatureCard>
        </div>

        {/* Supporting Trust Panel */}

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{
            duration: reduceMotion ? 0 : 0.5,
          }}
          className="relative mt-6 flex flex-col items-start justify-between gap-6 overflow-hidden rounded-3xl border border-primary/15 bg-primary/3 p-6 sm:p-8 lg:flex-row lg:items-center"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 size-64 rounded-full bg-primary/10 blur-[100px]"
          />

          <div className="relative flex items-start gap-4">
            <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl border border-primary/20 bg-primary/8 text-primary">
              <Network size={23} strokeWidth={1.7} />
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold">
                Six capabilities. One intelligent platform.
              </h3>

              <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
                AI-assisted workload extraction combined with deterministic cost
                calculations. No AI-generated pricing guesses.
              </p>
            </div>
          </div>

          <Link
            to="/optimizer"
            className="group relative inline-flex min-h-12 shrink-0 items-center justify-center gap-3 overflow-hidden rounded-full bg-primary px-6 text-sm font-bold text-background shadow-[0_0_25px_#C2F52720] transition-shadow hover:shadow-[0_0_40px_#C2F52745]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
            />

            <Zap size={16} fill="currentColor" className="relative" />

            <span className="relative">Start Optimizing</span>

            <ArrowUpRight
              size={17}
              className="relative transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
            />
          </Link>
        </motion.div>

        <p className="mt-5 text-center font-mono text-[10px] tracking-wider text-muted uppercase">
          Illustrative feature visualizations
        </p>
      </div>

      {/* Section Divider */}

      <motion.div
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0, scaleX: 0.7 }}
        whileInView={{ opacity: 1, scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        className="mx-auto my-12 h-px max-w-6xl bg-linear-to-r from-transparent via-primary/20 to-transparent sm:my-16"
      />
    </section>
  );
};

export default Features;
