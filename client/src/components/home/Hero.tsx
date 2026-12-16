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
  ArrowRight,
  ArrowDownRight,
  Zap,
  Layers3,
  Cpu,
  ShieldCheck,
  TrendingDown,
  Sparkles,
  Activity,
  Database,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useEffect, useState, type PointerEvent, type ReactNode } from "react";

/* ---------------------------------- */
/* Config                             */
/* ---------------------------------- */

const ease = [0.22, 1, 0.36, 1] as const;

/* Illustrative percentages. Replace with your real methodology. */
const LEVERS = [
  { id: "model", name: "Model selection", icon: Cpu, saving: 40 },
  { id: "cache", name: "Prompt caching", icon: Database, saving: 15 },
  { id: "route", name: "Smart routing", icon: Zap, saving: 10 },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease } },
};

const wordVariants = {
  hidden: { opacity: 0, rotateX: -90, y: 40 },
  visible: {
    opacity: 1,
    rotateX: 0,
    y: 0,
    transition: { type: "spring" as const, stiffness: 120, damping: 14 },
  },
};

/* ---------------------------------- */
/* Rolling money value                */
/* ---------------------------------- */

const Money = ({ value }: { value: number }) => {
  const reduceMotion = useReducedMotion();
  const amount = useMotionValue(value);
  const text = useTransform(
    amount,
    (v) => `$${Math.round(v).toLocaleString("en-US")}`,
  );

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
/* Floating glass card                */
/* ---------------------------------- */

interface FloatingCardProps {
  children: ReactNode;
  className: string;
  depth: number;
  delay: number;
}

const FloatingCard = ({
  children,
  className,
  depth,
  delay,
}: FloatingCardProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`absolute ${className}`}
      style={{ transform: `translateZ(${depth}px)` }}
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, scale: 0.6, rotateY: 60 }}
        animate={{ opacity: 1, scale: 1, rotateY: 0 }}
        transition={{ type: "spring", stiffness: 110, damping: 14, delay }}
      >
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -9, 0] }}
          transition={{
            duration: 4.5,
            delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          whileHover={reduceMotion ? undefined : { scale: 1.07 }}
          className="relative rounded-2xl border border-white/12 bg-linear-to-br from-surface to-background p-3 shadow-[0_6px_0_#00000070,0_25px_50px_#000000a0,inset_0_1px_0_#ffffff18] transition-colors hover:border-primary/40 sm:p-4"
        >
          <span
            aria-hidden="true"
            className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent"
          />
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* True 3D token cube                 */
/* ---------------------------------- */

const CUBE_FACES = [
  "rotateY(0deg)",
  "rotateY(90deg)",
  "rotateY(180deg)",
  "rotateY(-90deg)",
  "rotateX(90deg)",
  "rotateX(-90deg)",
];

const TokenCube = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={{ rotateX: -20, rotateY: 35 }}
      animate={reduceMotion ? undefined : { rotateX: -20, rotateY: 395 }}
      transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
      className="relative size-28 sm:size-36 [--half:3.5rem] sm:[--half:4.5rem]"
      style={{ transformStyle: "preserve-3d" }}
    >
      {CUBE_FACES.map((face) => (
        <div
          key={face}
          className="absolute inset-0 flex items-center justify-center rounded-2xl border border-primary/60 bg-linear-to-br from-primary/30 via-background/70 to-primary/10 text-primary shadow-[inset_0_0_35px_#C2F52740]"
          style={{ transform: `${face} translateZ(var(--half))` }}
        >
          <span className="absolute inset-2 rounded-xl border border-primary/20" />
          <Layers3
            className="size-12 drop-shadow-[0_0_12px_#C2F527] sm:size-16"
            strokeWidth={1.3}
          />
        </div>
      ))}

      {/* Glowing heart */}
      <motion.div
        animate={reduceMotion ? undefined : { scale: [0.8, 1.2, 0.8] }}
        transition={{ duration: 2.5, repeat: Infinity }}
        className="absolute inset-8 rounded-full bg-primary/70 blur-xl"
      />
    </motion.div>
  );
};

/* ---------------------------------- */
/* Orbit ring                         */
/* ---------------------------------- */

interface OrbitProps {
  size: string;
  tilt: string;
  duration: number;
  reverse?: boolean;
}

const Orbit = ({ size, tilt, duration, reverse = false }: OrbitProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute"
      style={{
        width: size,
        height: size,
        transform: tilt,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.div
        animate={reduceMotion ? undefined : { rotate: reverse ? -360 : 360 }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
        className="relative size-full rounded-full border border-primary/30"
      >
        <span className="absolute -top-1.5 left-1/2 size-3 rounded-full bg-primary shadow-[0_0_20px_4px_#C2F52790]" />
        <span className="absolute -bottom-1 left-1/2 size-2 rounded-full bg-white shadow-[0_0_14px_#C2F527]" />
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Interactive 3D engine              */
/* ---------------------------------- */

const OptimizationEngine = () => {
  const reduceMotion = useReducedMotion();

  const [spend, setSpend] = useState(1000);
  const [active, setActive] = useState<string[]>(LEVERS.map((l) => l.id));

  const percent = LEVERS.filter((l) => active.includes(l.id)).reduce(
    (total, l) => total + l.saving,
    0,
  );
  const savings = Math.round((spend * percent) / 100);
  const optimized = spend - savings;

  const toggle = (id: string) =>
    setActive((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 100, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 100, damping: 20 });
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [14, -14]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-18, 18]);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    mouseX.set((event.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const resetRotation = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="mx-auto w-full max-w-[580px]">
      {/* 3D stage */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetRotation}
        className="relative h-[440px] sm:h-[520px]"
        style={{ perspective: 1200 }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-[90px]"
        />

        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative flex size-full items-center justify-center"
        >
          {/* Moving grid floor */}
          <motion.div
            aria-hidden="true"
            animate={
              reduceMotion
                ? undefined
                : { backgroundPosition: ["0px 0px", "0px 32px"] }
            }
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
            className="pointer-events-none absolute inset-x-0 bottom-0 h-64 opacity-50 [mask-image:radial-gradient(ellipse,black,transparent_70%)]"
            style={{
              transform: "translateY(40px) translateZ(-90px) rotateX(70deg)",
              backgroundImage:
                "linear-gradient(#C2F52740 1px, transparent 1px), linear-gradient(90deg, #C2F52740 1px, transparent 1px)",
              backgroundSize: "32px 32px",
            }}
          />

          <Orbit size="min(330px, 84vw)" tilt="rotateX(72deg)" duration={11} />
          <Orbit
            size="min(290px, 74vw)"
            tilt="rotateY(68deg) rotateX(20deg)"
            duration={15}
            reverse
          />
          <Orbit
            size="min(250px, 64vw)"
            tilt="rotateX(55deg) rotateY(-40deg)"
            duration={9}
          />

          <TokenCube />

          <FloatingCard
            className="top-[3%] left-0 w-[138px] sm:w-[185px]"
            depth={50}
            delay={0.3}
          >
            <div className="flex items-center gap-2 text-[10px] text-muted sm:text-xs">
              <Activity size={14} />
              Current spend
            </div>
            <div className="mt-2 font-mono text-xl font-semibold sm:text-2xl">
              <Money value={spend} />
            </div>
            <div aria-hidden="true" className="mt-2 flex h-7 items-end gap-1">
              {[35, 50, 45, 70, 55, 85, 100].map((height, i) => (
                <motion.span
                  key={i}
                  initial={reduceMotion ? false : { height: 0 }}
                  animate={{ height: `${height}%` }}
                  transition={{ delay: 0.6 + i * 0.08 }}
                  className="flex-1 rounded-sm bg-white/20"
                />
              ))}
            </div>
          </FloatingCard>

          <FloatingCard
            className="top-[9%] right-0 w-[142px] sm:w-[200px]"
            depth={90}
            delay={0.5}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] text-muted sm:text-xs">
              Monthly savings
              <TrendingDown size={16} className="text-primary" />
            </div>
            <div className="mt-2 font-mono text-2xl font-bold text-primary [text-shadow:0_0_24px_#C2F52780] sm:text-4xl">
              <Money value={savings} />
            </div>
            <div className="mt-2 flex items-center gap-1 text-[10px] text-primary">
              <ArrowDownRight size={13} />
              {percent}% lower cost
            </div>
          </FloatingCard>

          <FloatingCard
            className="right-[4%] bottom-[5%] w-[150px] sm:w-[205px]"
            depth={70}
            delay={0.7}
          >
            <div className="flex items-center justify-between gap-2 text-[10px] text-muted sm:text-xs">
              Optimized spend
              <Zap size={15} className="text-primary" />
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold text-primary">
              <Money value={optimized} />
            </div>
            <div
              aria-hidden="true"
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                initial={reduceMotion ? false : { width: 0 }}
                animate={{ width: `${100 - percent}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.8, ease }}
                className="h-full rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
              />
            </div>
          </FloatingCard>
        </motion.div>
      </div>

      {/* Playground controls (kept flat so they are easy to use) */}
      <div className="relative rounded-3xl border border-white/10 bg-surface/80 p-4 shadow-[0_6px_0_#00000060,0_25px_60px_#00000080] backdrop-blur-xl">
        <label className="flex items-center justify-between gap-4 font-mono text-[10px] tracking-wider text-muted uppercase">
          <span className="shrink-0">Your monthly spend</span>
          <input
            type="range"
            min={100}
            max={10000}
            step={100}
            value={spend}
            onChange={(e) => setSpend(Number(e.target.value))}
            aria-valuetext={`$${spend} per month`}
            className="w-full accent-[#C2F527]"
          />
        </label>

        <div
          role="group"
          aria-label="Optimization levers"
          className="mt-4 grid gap-2 sm:grid-cols-3"
        >
          {LEVERS.map(({ id, name, icon: Icon, saving }) => {
            const isOn = active.includes(id);

            return (
              <motion.button
                key={id}
                type="button"
                aria-pressed={isOn}
                onClick={() => toggle(id)}
                whileHover={reduceMotion ? undefined : { y: -3 }}
                whileTap={reduceMotion ? undefined : { y: 3 }}
                className={`flex min-h-12 items-center gap-2 rounded-xl border px-3 text-left text-xs font-medium transition-colors ${
                  isOn
                    ? "border-primary/50 bg-primary/15 text-foreground shadow-[0_4px_0_color-mix(in_srgb,#C2F527_40%,black)]"
                    : "border-white/10 bg-background/60 text-muted shadow-[0_4px_0_#00000080]"
                }`}
              >
                <Icon
                  size={15}
                  className={isOn ? "shrink-0 text-primary" : "shrink-0"}
                />
                <span className="flex-1">{name}</span>
                <span className="font-mono text-[10px]">-{saving}%</span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <p className="mt-4 text-center font-mono text-[10px] tracking-widest text-muted uppercase">
        Illustrative savings preview · tap a lever to try it
      </p>
    </div>
  );
};

/* ---------------------------------- */
/* Hero                               */
/* ---------------------------------- */

const Hero = () => {
  const reduceMotion = useReducedMotion();

  const spotX = useMotionValue(-600);
  const spotY = useMotionValue(-600);
  const spotlight = useMotionTemplate`radial-gradient(450px circle at ${spotX}px ${spotY}px, rgba(194,245,39,0.09), transparent 70%)`;

  const handleSpotlight = (event: PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    spotX.set(event.clientX - rect.left);
    spotY.set(event.clientY - rect.top);
  };

  return (
    <section
      onPointerMove={handleSpotlight}
      className="relative isolate overflow-hidden"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          style={{ background: spotlight }}
          className="absolute inset-0"
        />

        <motion.div
          animate={
            reduceMotion ? undefined : { x: [0, -120, 0], y: [0, 80, 0] }
          }
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 size-[500px] rounded-full bg-primary/10 blur-[140px]"
        />

        <motion.div
          animate={
            reduceMotion ? undefined : { x: [0, 100, 0], y: [0, -60, 0] }
          }
          transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 -left-40 size-[420px] rounded-full bg-primary/8 blur-[130px]"
        />

        <div className="absolute inset-0 bg-[radial-gradient(#ffffff12_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      </div>

      <div className="mx-auto grid min-h-[calc(100svh-100px)] max-w-7xl items-center gap-10 px-5 pt-8 pb-16 sm:px-8 lg:grid-cols-2 lg:gap-8 lg:pt-10 lg:pb-20">
        {/* Left content */}
        <motion.div
          variants={containerVariants}
          initial={reduceMotion ? false : "hidden"}
          animate="visible"
          className="relative z-10 min-w-0"
        >
          <motion.div
            variants={itemVariants}
            className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 shadow-[0_4px_0_#00000060,0_0_30px_#C2F52725]"
          >
            <span className="relative flex size-2">
              <span className="absolute size-full animate-ping rounded-full bg-primary opacity-50 motion-reduce:animate-none" />
              <span className="relative size-2 rounded-full bg-primary" />
            </span>
            <span className="font-mono text-[10px] tracking-wider text-primary uppercase sm:text-xs">
              LLM Cost Intelligence
            </span>
            <Sparkles size={13} className="text-primary" />
          </motion.div>

          {/* 3D flip-in headline */}
          <motion.h1
            variants={containerVariants}
            className="font-display text-[clamp(2.75rem,5.5vw,5.5rem)] leading-[1.04] font-bold tracking-[-0.055em] [perspective:800px]"
          >
            <span className="block">
              {["Stop", "overpaying"].map((word) => (
                <motion.span
                  key={word}
                  variants={wordVariants}
                  className="mr-[0.22em] inline-block [text-shadow:0_2px_0_#00000090,0_5px_0_#00000050,0_14px_30px_#000000a0]"
                >
                  {word}
                </motion.span>
              ))}
            </span>

            <span className="block">
              <motion.span
                variants={wordVariants}
                className="mr-[0.22em] inline-block"
              >
                for
              </motion.span>
              <motion.span
                variants={wordVariants}
                className="inline-block text-primary [text-shadow:0_1px_0_#8fb51d,0_3px_0_#789b16,0_5px_0_#607c11,0_7px_0_#48600c,0_0_45px_#C2F52770]"
              >
                AI.
              </motion.span>
            </span>

            <motion.span variants={wordVariants} className="block">
              <motion.span
                animate={
                  reduceMotion
                    ? undefined
                    : { backgroundPosition: ["200% 0%", "0% 0%"] }
                }
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="inline-block bg-[linear-gradient(90deg,#8a8f98,#ffffff,#C2F527,#8a8f98)] bg-[length:200%_100%] bg-clip-text pb-2 text-transparent"
              >
                Start optimizing.
              </motion.span>
            </motion.span>
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg"
          >
            Compare LLM models, uncover hidden savings, and optimize your AI API
            spending with transparent, data-driven recommendations.
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <motion.div
              whileHover={reduceMotion ? undefined : { y: -4 }}
              whileTap={reduceMotion ? undefined : { y: 4 }}
            >
              <Link
                to="/optimizer"
                className="group relative inline-flex min-h-14 items-center gap-3 overflow-hidden rounded-full bg-primary px-7 text-sm font-bold text-background shadow-[0_6px_0_#607c11,0_18px_45px_#C2F52750,inset_0_1px_0_#ffffffa0]"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
                />
                <Zap size={18} fill="currentColor" className="relative" />
                <span className="relative">Optimize My Costs</span>
                <ArrowUpRight
                  size={18}
                  className="relative transition-transform group-hover:rotate-45"
                />
              </Link>
            </motion.div>

            <Link
              to="/methodology"
              className="group inline-flex min-h-14 items-center gap-2 rounded-full border border-white/12 bg-white/3 px-6 text-sm font-medium text-foreground shadow-[0_6px_0_#00000070] transition-all hover:-translate-y-1 hover:border-primary/40 hover:bg-primary/10"
            >
              How it works
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-9 flex flex-wrap gap-3"
          >
            {["100% free", "No login required", "Transparent calculations"].map(
              (item) => (
                <div
                  key={item}
                  className="flex items-center gap-2 rounded-full border border-white/8 bg-surface/60 px-3 py-1.5"
                >
                  <ShieldCheck size={14} className="text-primary" />
                  <span className="text-xs text-muted">{item}</span>
                </div>
              ),
            )}
          </motion.div>

          <motion.div
            variants={itemVariants}
            className="mt-9 flex items-center gap-3"
          >
            <span className="h-px w-8 bg-primary/50" />
            <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
              Spend Less. Build More.
            </span>
          </motion.div>
        </motion.div>

        {/* Right 3D playground */}
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.9, ease }}
          className="relative min-w-0"
        >
          <OptimizationEngine />
        </motion.div>
      </div>

      <div
        aria-hidden="true"
        className="mx-auto h-px max-w-6xl bg-linear-to-r from-transparent via-primary/30 to-transparent"
      />
    </section>
  );
};

export default Hero;
