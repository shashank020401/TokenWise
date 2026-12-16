import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import {
  motion,
  animate,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Infinity as InfinityIcon,
  Zap,
  ShieldCheck,
  CheckCircle2,
  TrendingDown,
  Layers3,
  Sparkles,
  Coins,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

const ease = [0.22, 1, 0.36, 1] as const;
const preserve3d = { transformStyle: "preserve-3d" } as const;

/* ---------------------------------- */
/* 3D Magnetic Button                 */
/* ---------------------------------- */

interface MagneticButtonProps {
  children: ReactNode;
  to: string;
  primary?: boolean;
}

const MagneticButton = ({ children, to, primary = false }: MagneticButtonProps) => {
  const reduce = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);

  const cfg = { stiffness: 180, damping: 16, mass: 0.4 };
  const sx = useSpring(x, cfg);
  const sy = useSpring(y, cfg);
  const srx = useSpring(rx, cfg);
  const sry = useSpring(ry, cfg);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const dx = e.clientX - r.left - r.width / 2;
    const dy = e.clientY - r.top - r.height / 2;
    x.set(dx * 0.18);
    y.set(dy * 0.18);
    rx.set(-(dy / r.height) * 22);
    ry.set((dx / r.width) * 22);
  };

  const onLeave = () => {
    x.set(0);
    y.set(0);
    rx.set(0);
    ry.set(0);
  };

  return (
    <div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ perspective: 600 }}
      className="w-full p-2 sm:w-auto"
    >
      <motion.div
        style={{
          x: reduce ? 0 : sx,
          y: reduce ? 0 : sy,
          rotateX: reduce ? 0 : srx,
          rotateY: reduce ? 0 : sry,
        }}
        whileTap={reduce ? undefined : { scale: 0.96 }}
      >
        <Link
          to={to}
          className={`group relative isolate inline-flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-full border px-7 text-sm font-bold transition-[box-shadow,border-color,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:w-auto ${
            primary
              ? "border-primary bg-primary text-background shadow-[0_6px_0_#789b16,0_0_40px_#C2F52735] hover:shadow-[0_6px_0_#789b16,0_0_70px_#C2F52760]"
              : "border-white/10 bg-surface/80 text-foreground hover:border-primary/40 hover:text-primary"
          }`}
        >
          {primary && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-linear-to-r from-transparent via-white/50 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
            />
          )}
          {children}
        </Link>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Orbital Ring (spinning + satellite)*/
/* ---------------------------------- */

interface OrbitalRingProps {
  tilt: string;
  size: number;
  opacity?: number;
  duration: number;
  reverse?: boolean;
  satellite?: boolean;
}

const OrbitalRing = ({
  tilt,
  size,
  opacity = 0.2,
  duration,
  reverse = false,
  satellite = false,
}: OrbitalRingProps) => {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      style={{ width: size, height: size, transform: tilt }}
      className="pointer-events-none absolute"
    >
      <motion.div
        animate={reduce ? undefined : { rotate: reverse ? -360 : 360 }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
        style={{ borderColor: `rgba(194, 245, 39, ${opacity})` }}
        className="size-full rounded-full border"
      >
        {satellite && (
          <span className="absolute top-0 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-[0_0_18px_#C2F527,0_0_40px_#C2F52770]" />
        )}
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Depth Particles                    */
/* ---------------------------------- */

const particles = [
  { top: "8%", left: "22%", size: 3, z: 90 },
  { top: "16%", left: "80%", size: 4, z: 140 },
  { top: "34%", left: "-6%", size: 2, z: -60 },
  { top: "40%", left: "104%", size: 3, z: 60 },
  { top: "70%", left: "-2%", size: 4, z: 120 },
  { top: "78%", left: "96%", size: 2, z: -80 },
  { top: "92%", left: "34%", size: 3, z: 70 },
  { top: "-4%", left: "50%", size: 2, z: -100 },
  { top: "98%", left: "66%", size: 3, z: 150 },
  { top: "56%", left: "-14%", size: 2, z: 40 },
  { top: "52%", left: "112%", size: 4, z: -40 },
  { top: "22%", left: "62%", size: 2, z: 110 },
];

/* ---------------------------------- */
/* Floating Cards (true 3D depth)     */
/* ---------------------------------- */

interface FloatingCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  className: string;
  depth: number;
  rotation?: number;
  delay?: number;
}

const FloatingCard = ({
  icon: Icon,
  label,
  value,
  className,
  depth,
  rotation = 0,
  delay = 0,
}: FloatingCardProps) => {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      style={{ transform: `translateZ(${depth}px)` }}
      className={`pointer-events-none absolute z-20 ${className}`}
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: reduce ? 0 : 0.6, delay: reduce ? 0 : delay, ease }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -9, 0] }}
          transition={{ duration: 4, delay, repeat: Infinity, ease: "easeInOut" }}
          style={{ rotate: rotation }}
          className="relative flex items-center gap-3 rounded-2xl border border-primary/25 bg-surface/90 px-4 py-3 shadow-[0_20px_45px_#00000070,0_0_30px_#C2F52712] backdrop-blur-xl"
        >
          <div className="absolute inset-x-5 top-0 h-px bg-linear-to-r from-transparent via-primary/70 to-transparent" />
          <div className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <Icon size={17} strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-mono text-[9px] tracking-wider text-muted uppercase">{label}</p>
            <p className="mt-1 text-xs font-semibold whitespace-nowrap text-primary">{value}</p>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Interactive 3D Infinity Scene      */
/* ---------------------------------- */

const LAYERS = 18;

const InfinityScene = () => {
  const reduce = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const spin = useMotionValue(0);
  const pulse = useMotionValue(0);

  const springX = useSpring(rotateX, { stiffness: 100, damping: 18 });
  const springY = useSpring(rotateY, { stiffness: 100, damping: 18 });
  const springSpin = useSpring(spin, { stiffness: 60, damping: 14 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * 34);
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 40);
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  const burst = () => {
    if (reduce) return;
    spin.set(spin.get() + 360);
    pulse.set(0);
    animate(pulse, 1, { duration: 1.1, ease });
  };

  const ringScale = useTransform(pulse, [0, 1], [0.4, 2.4]);
  const ringOpacity = useTransform(pulse, [0, 0.15, 1], [0, 0.8, 0]);

  return (
    <div
      aria-hidden="true"
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={burst}
      style={{ perspective: 1200 }}
      className="relative mx-auto flex h-[300px] w-full max-w-[680px] cursor-pointer items-center justify-center sm:h-[400px]"
    >
      {/* Ambient light */}
      <div className="pointer-events-none absolute top-1/2 left-1/2 h-44 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/20 blur-[100px] sm:w-[28rem]" />

      {/* Perspective floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
        style={{ perspective: 420 }}
      >
        <div
          className="absolute inset-x-[-30%] bottom-0 h-[230%] origin-bottom bg-[linear-gradient(#C2F52722_1px,transparent_1px),linear-gradient(90deg,#C2F52722_1px,transparent_1px)] [background-size:32px_32px]"
          style={{ transform: "rotateX(76deg)" }}
        />
      </div>

      {/* Click shockwave */}
      <motion.div
        style={{ scale: ringScale, opacity: ringOpacity }}
        className="pointer-events-none absolute top-1/2 left-1/2 size-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary shadow-[0_0_40px_#C2F52780]"
      />

      {/* Idle sway wrapper */}
      <motion.div
        animate={reduce ? undefined : { rotateY: [-9, 9, -9], rotateX: [3, -3, 3] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        style={preserve3d}
        className="relative size-64 sm:size-80"
      >
        {/* Pointer tilt wrapper */}
        <motion.div
          style={{
            rotateX: reduce ? 0 : springX,
            rotateY: reduce ? 0 : springY,
            ...preserve3d,
          }}
          className="relative flex size-full items-center justify-center"
        >
          {/* Rings */}
          <OrbitalRing size={270} tilt="rotateX(68deg) rotateZ(-20deg)" opacity={0.3} duration={14} satellite />
          <OrbitalRing size={300} tilt="rotateY(68deg) rotateZ(20deg)" opacity={0.22} duration={19} reverse satellite />
          <OrbitalRing size={240} tilt="rotateX(40deg) rotateY(-48deg)" opacity={0.15} duration={24} />

          {/* Depth particles */}
          {particles.map((p, i) => (
            <motion.span
              key={i}
              animate={reduce ? undefined : { opacity: [0.25, 0.9, 0.25] }}
              transition={{ duration: 2.5 + (i % 3), delay: (i % 4) * 0.25, repeat: Infinity }}
              style={{
                top: p.top,
                left: p.left,
                width: p.size,
                height: p.size,
                transform: `translateZ(${p.z}px)`,
              }}
              className="absolute rounded-full bg-primary/80 shadow-[0_0_12px_#C2F527]"
            />
          ))}

          {/* Extruded infinity */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 0.7, rotateX: 50 }}
            whileInView={{ opacity: 1, scale: 1, rotateX: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduce ? 0 : 1, ease }}
            style={{ rotateY: reduce ? 0 : springSpin, ...preserve3d }}
            className="relative flex h-40 w-56 items-center justify-center sm:h-52 sm:w-72"
          >
            {Array.from({ length: LAYERS }, (_, i) => {
              const shade = Math.round(40 + (1 - i / LAYERS) * 60);
              return (
                <div
                  key={i}
                  style={{
                    transform: `translateZ(-${(i + 1) * 2.6}px)`,
                    color: `rgb(${Math.round(shade * 0.9)}, ${Math.round(shade * 1.25)}, ${Math.round(shade * 0.2)})`,
                  }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <InfinityIcon strokeWidth={2.4} className="h-full w-full" />
                </div>
              );
            })}

            {/* Back face too, so the spin looks solid */}
            <div
              style={{ transform: `translateZ(-${LAYERS * 2.6 + 4}px)` }}
              className="absolute inset-0 flex items-center justify-center text-[#1d2605]"
            >
              <InfinityIcon strokeWidth={2.4} className="h-full w-full" />
            </div>

            {/* Glowing front */}
            <div
              style={{ transform: "translateZ(4px)" }}
              className="relative flex size-full items-center justify-center"
            >
              <InfinityIcon
                strokeWidth={2.4}
                className="absolute size-full text-primary/50 blur-xl"
              />
              <InfinityIcon
                strokeWidth={2.4}
                className="relative size-full text-primary drop-shadow-[0_0_22px_#C2F52780]"
              />
              <InfinityIcon
                strokeWidth={0.6}
                className="absolute size-full text-[#edffb5]/80"
              />
            </div>
          </motion.div>

          {/* Energy core */}
          <motion.div
            animate={reduce ? undefined : { scale: [1, 1.15, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            style={{ transform: "translateZ(70px)" }}
            className="pointer-events-none absolute flex size-10 items-center justify-center rounded-full border border-primary/50 bg-background shadow-[0_0_40px_#C2F52760]"
          >
            <Zap size={18} fill="currentColor" className="text-primary" />
          </motion.div>

          {/* Floating cards at different depths */}
          <FloatingCard
            icon={TrendingDown}
            label="AI Spending"
            value="Cost efficiency"
            className="-top-4 -right-24 hidden sm:block lg:-right-36"
            depth={130}
            rotation={6}
            delay={0.2}
          />
          <FloatingCard
            icon={Layers3}
            label="Optimization"
            value="Smarter models"
            className="-bottom-2 -left-24 hidden sm:block lg:-left-36"
            depth={90}
            rotation={-6}
            delay={0.4}
          />
        </motion.div>
      </motion.div>

      {/* Ground glow */}
      <div className="pointer-events-none absolute bottom-9 left-1/2 h-5 w-56 -translate-x-1/2 rounded-full bg-primary/20 blur-xl sm:w-72" />

      <div className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[9px] tracking-[0.25em] whitespace-nowrap text-primary/60 uppercase">
        Efficiency without limits
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Headline word reveal (3D flip)     */
/* ---------------------------------- */

const FlipWords = ({ words, className }: { words: string[]; className?: string }) => {
  const reduce = useReducedMotion();
  return (
    <span className={className} style={{ perspective: 800, display: "inline-block" }}>
      {words.map((word, i) => (
        <motion.span
          key={word}
          initial={reduce ? false : { opacity: 0, rotateX: -80, y: 24 }}
          whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: reduce ? 0 : 0.7, delay: reduce ? 0 : i * 0.12, ease }}
          style={{ display: "inline-block", transformOrigin: "50% 100%" }}
          className="mr-[0.25em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </span>
  );
};

/* ---------------------------------- */
/* Interactive Savings Peek           */
/* ---------------------------------- */

const money = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

const SavingsPeek = () => {
  const reduce = useReducedMotion();
  const [spend, setSpend] = useState(5000);

  // Uses the same 60% figure as the "How it works" example scenario.
  const optimized = spend * 0.4;
  const monthly = spend - optimized;

  return (
    <div className="relative mx-auto mt-9 max-w-xl overflow-hidden rounded-2xl border border-primary/20 bg-background/50 p-5 text-left backdrop-blur-sm sm:p-6">
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/60 to-transparent" />

      <div className="flex items-center justify-between gap-3">
        <label htmlFor="cta-spend" className="flex items-center gap-2 text-xs font-medium">
          <Coins size={15} className="text-primary" />
          Your monthly AI spend
        </label>
        <output
          htmlFor="cta-spend"
          className="font-mono text-sm font-semibold text-primary"
        >
          {money(spend)}
        </output>
      </div>

      <input
        id="cta-spend"
        type="range"
        min={500}
        max={50000}
        step={500}
        value={spend}
        onChange={(e) => setSpend(Number(e.target.value))}
        className="mt-4 h-2 w-full cursor-pointer accent-primary"
      />

      <div className="mt-5 space-y-3">
        {[
          { label: "Current", value: spend, width: "100%", color: "bg-zinc-600" },
          { label: "Optimized", value: optimized, width: "40%", color: "bg-primary" },
        ].map((bar) => (
          <div key={bar.label} className="flex items-center gap-3">
            <span className="w-20 shrink-0 text-[11px] text-muted">{bar.label}</span>
            <div className="h-3 flex-1 overflow-hidden rounded-md bg-white/5">
              <motion.div
                initial={false}
                animate={{ width: bar.width }}
                transition={{ duration: reduce ? 0 : 0.5, ease }}
                className={`h-full rounded-md ${bar.color} ${
                  bar.label === "Optimized" ? "shadow-[0_0_14px_#C2F52780]" : ""
                }`}
              />
            </div>
            <span className="w-20 shrink-0 text-right font-mono text-[11px]">
              {money(bar.value)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/5 pt-4">
        <p className="text-xs text-muted">
          Example scenario:{" "}
          <span className="font-mono font-semibold text-primary" aria-live="polite">
            {money(monthly)}/mo · {money(monthly * 12)}/yr
          </span>
        </p>
        <span className="font-mono text-[9px] tracking-wider text-muted uppercase">
          Illustrative · not a guarantee
        </span>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Trust Indicators                   */
/* ---------------------------------- */

const trustIndicators = [
  { icon: CheckCircle2, label: "100% Free" },
  { icon: ShieldCheck, label: "No Account Required" },
  { icon: Zap, label: "Transparent Estimates" },
];

/* ---------------------------------- */
/* Main CTA Section                   */
/* ---------------------------------- */

const CTA = () => {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);
  const spotlight = useMotionTemplate`radial-gradient(480px circle at ${mouseX}px ${mouseY}px, #C2F52714, transparent 80%)`;

  // Scroll-linked 3D entrance: the panel starts tilted back and flattens as it centers.
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ["start end", "center center"],
  });
  const tiltX = useTransform(scrollYProgress, [0, 1], [18, 0]);
  const cardScale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  const cardOpacity = useTransform(scrollYProgress, [0, 0.35], [0, 1]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - r.left);
    mouseY.set(e.clientY - r.top);
  };

  const onLeave = () => {
    mouseX.set(-500);
    mouseY.set(-500);
  };

  return (
    <section
      id="cta"
      aria-labelledby="cta-heading"
      className="relative isolate overflow-hidden py-20 sm:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          animate={reduce ? undefined : { scale: [1, 1.12, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/2 h-96 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/8 blur-[150px]"
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8" style={{ perspective: 1600 }}>
        <motion.div
          ref={cardRef}
          onPointerMove={onMove}
          onPointerLeave={onLeave}
          style={
            reduce
              ? undefined
              : {
                  rotateX: tiltX,
                  scale: cardScale,
                  opacity: cardOpacity,
                  transformOrigin: "50% 100%",
                }
          }
          className="relative isolate overflow-hidden rounded-[32px] border border-primary/25 bg-surface/70 shadow-[0_40px_120px_#00000070,0_0_80px_#C2F52710] sm:rounded-[40px]"
        >
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-primary/90 to-transparent sm:inset-x-32"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-20 bottom-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse,black,transparent_80%)]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-primary/10 blur-[130px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -left-32 size-96 rounded-full bg-primary/6 blur-[130px]"
          />

          {["top-5 left-5 border-t border-l rounded-tl-md", "top-5 right-5 border-t border-r rounded-tr-md", "bottom-5 left-5 border-b border-l rounded-bl-md", "right-5 bottom-5 border-r border-b rounded-br-md"].map((c) => (
            <div
              key={c}
              aria-hidden="true"
              className={`absolute size-5 border-primary/30 ${c}`}
            />
          ))}

          <div className="relative px-5 pt-10 pb-12 text-center sm:px-12 sm:pt-14 sm:pb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
              <Sparkles size={14} className="text-primary" />
              <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
                The smarter way to build
              </span>
            </div>

            <InfinityScene />

            <h2
              id="cta-heading"
              className="mt-7 font-display text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.98] font-bold tracking-[-0.06em]"
            >
              <FlipWords words={["Spend", "Less."]} />
              <span className="mt-2 block">
                <FlipWords
                  words={["Build", "More."]}
                  className="bg-linear-to-b from-[#e3ff8b] via-primary to-[#8db51a] bg-clip-text text-transparent"
                />
              </span>
            </h2>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: reduce ? 0 : 0.5, delay: reduce ? 0 : 0.3 }}
              className="mx-auto mt-7 max-w-xl text-sm leading-relaxed text-muted sm:text-lg"
            >
              Stop letting unnecessary AI costs slow you down. Discover smarter
              models, identify potential savings and make every token count.
            </motion.p>

            <SavingsPeek />

            <div className="mt-7 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
              <MagneticButton to="/optimizer" primary>
                <Zap size={18} fill="currentColor" />
                Optimize My Costs
                <ArrowUpRight
                  size={19}
                  className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                />
              </MagneticButton>

              <MagneticButton to="/methodology">
                Explore Methodology
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
                />
              </MagneticButton>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-4">
              {trustIndicators.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon size={15} strokeWidth={1.8} className="text-primary" />
                  <span className="text-xs text-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/5 bg-background/40 px-6 py-4 sm:justify-between sm:px-8">
            <div className="flex items-center gap-2">
              <motion.span
                animate={reduce ? undefined : { opacity: [1, 0.3, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
              />
              <span className="font-mono text-[9px] tracking-wider text-muted uppercase">
                Built for developers and innovators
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