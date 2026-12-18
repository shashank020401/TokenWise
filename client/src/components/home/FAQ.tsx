import { useState, useId, useRef, useMemo, type PointerEvent } from "react";
import {
  motion,
  AnimatePresence,
  useAnimationFrame,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";
import {
  Plus,
  Minus,
  HelpCircle,
  ArrowUpRight,
  MessageCircle,
  ShieldCheck,
  Calculator,
  Cpu,
  Sparkles,
  FileText,
  Zap,
  Database,
  Search,
  X,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router-dom";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------- */
/* FAQ Data                           */
/* ---------------------------------- */

interface FAQData {
  question: string;
  answer: string;
  icon: LucideIcon;
  category: string;
}

const faqs: FAQData[] = [
  {
    question: "What is TokenWise?",
    answer:
      "TokenWise is an LLM cost optimization tool designed to help developers, startups and businesses understand their AI API spending, compare model alternatives and discover potential savings through transparent calculations.",
    icon: HelpCircle,
    category: "General",
  },
  {
    question: "Is TokenWise free to use?",
    answer:
      "Yes. TokenWise is designed to provide its core cost analysis and optimization reports for free, without requiring an account or payment information.",
    icon: Zap,
    category: "General",
  },
  {
    question: "How are my estimated savings calculated?",
    answer:
      "TokenWise calculates costs using your monthly request volume, input and output token usage, model pricing and eligible optimization strategies. The production engine uses deterministic mathematics rather than AI-generated pricing estimates, with documented assumptions to avoid double-counting savings.",
    icon: Calculator,
    category: "Calculations",
  },
  {
    question: "Which AI providers does TokenWise support?",
    answer:
      "TokenWise is designed to compare models from OpenAI, Anthropic, Google, Mistral AI, DeepSeek and Groq. Model availability and pricing depend on the version of the pricing catalog used for your analysis.",
    icon: Cpu,
    category: "Providers",
  },
  {
    question: "What optimization strategies are considered?",
    answer:
      "TokenWise evaluates five strategies: model selection, prompt caching, batch processing, intelligent model routing and committed capacity. Each strategy is evaluated against your workload characteristics and applicable pricing assumptions.",
    icon: Database,
    category: "Optimization",
  },
  {
    question: "Will switching models affect response quality?",
    answer:
      "It can. Lower-cost models may have different reasoning abilities, accuracy, latency and context limits. TokenWise considers your selected quality requirements when suggesting alternatives, but you should validate recommended models against your own production workloads before switching.",
    icon: ShieldCheck,
    category: "Model Quality",
  },
  {
    question: "How does TokenWise use artificial intelligence?",
    answer:
      "AI is used to extract structured workload information from natural-language descriptions. You can review and edit the extracted values or enter your workload manually. Cost calculations and optimization estimates are handled by deterministic logic.",
    icon: Sparkles,
    category: "Artificial Intelligence",
  },
  {
    question: "Can I share my optimization report?",
    answer:
      "TokenWise is designed to generate shareable reports containing workload estimates, cost comparisons and optimization recommendations. Personal contact details such as your email address and company name are excluded from public reports.",
    icon: FileText,
    category: "Reports",
  },
  {
    question: "Are the estimated savings guaranteed?",
    answer:
      "No. Savings are estimates based on the supplied workload, available pricing information and documented assumptions. Actual costs may vary depending on provider pricing changes, cache performance, request distribution and production usage.",
    icon: Calculator,
    category: "Calculations",
  },
];

const categories = ["All", ...Array.from(new Set(faqs.map((f) => f.category)))];

const slug = (q: string) =>
  "faq-" +
  q
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/* ---------------------------------- */
/* Accordion Item (3D tilt + lift)    */
/* ---------------------------------- */

interface FAQItemProps {
  faq: FAQData;
  number: number;
  isOpen: boolean;
  onToggle: () => void;
}

const FAQItem = ({ faq, number, isOpen, onToggle }: FAQItemProps) => {
  const reduce = useReducedMotion();
  const id = useId();
  const buttonId = `${id}-button`;
  const panelId = `${id}-panel`;
  const Icon = faq.icon;

  const mouseX = useMotionValue(-300);
  const mouseY = useMotionValue(-300);
  const rx = useSpring(0, { stiffness: 160, damping: 18 });
  const ry = useSpring(0, { stiffness: 160, damping: 18 });

  const spotlight = useMotionTemplate`radial-gradient(300px circle at ${mouseX}px ${mouseY}px, #C2F52718, transparent 80%)`;

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    mouseX.set(x);
    mouseY.set(y);
    rx.set(-(y / r.height - 0.5) * 5);
    ry.set((x / r.width - 0.5) * 5);
  };

  const onLeave = () => {
    mouseX.set(-300);
    mouseY.set(-300);
    rx.set(0);
    ry.set(0);
  };

  return (
    <motion.div
      layout={!reduce}
      id={slug(faq.question)}
      initial={reduce ? false : { opacity: 0, y: 24, rotateX: -12 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.94 }}
      transition={{ duration: reduce ? 0 : 0.45, ease }}
      style={{ perspective: 1000 }}
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        animate={{
          scale: isOpen && !reduce ? 1.015 : 1,
          y: isOpen && !reduce ? -2 : 0,
        }}
        transition={{ duration: reduce ? 0 : 0.35, ease }}
        style={{
          rotateX: reduce ? 0 : rx,
          rotateY: reduce ? 0 : ry,
          transformStyle: "preserve-3d",
        }}
        className={`group relative isolate overflow-hidden rounded-2xl border transition-[border-color,background-color,box-shadow] duration-300 ${
          isOpen
            ? "border-primary/35 bg-surface shadow-[0_24px_60px_#00000070,0_0_40px_#C2F52710]"
            : "border-white/8 bg-surface/60 hover:border-primary/20"
        }`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10"
        />

        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent to-transparent transition-colors duration-300 ${
            isOpen ? "via-primary/70" : "via-white/10"
          }`}
        />

        <AnimatePresence>
          {isOpen && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0, scaleY: 0 }}
              animate={{ opacity: 1, scaleY: 1 }}
              exit={{ opacity: 0, scaleY: 0 }}
              transition={{ duration: reduce ? 0 : 0.35, ease }}
              className="absolute inset-y-5 left-0 w-0.5 rounded-full bg-primary shadow-[0_0_15px_#C2F527]"
            />
          )}
        </AnimatePresence>

        <h3>
          <button
            id={buttonId}
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
            className="relative flex w-full items-center gap-4 rounded-2xl px-4 py-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary sm:px-6"
          >
            <div
              aria-hidden="true"
              className={`relative flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-300 sm:size-11 ${
                isOpen
                  ? "border-primary/30 bg-primary/10 text-primary shadow-[0_0_24px_#C2F52725]"
                  : "border-white/8 bg-background/70 text-muted group-hover:text-primary"
              }`}
            >
              <Icon size={19} strokeWidth={1.7} />
            </div>

            <span className="hidden font-mono text-[10px] text-muted/70 sm:block">
              {String(number).padStart(2, "0")}
            </span>

            <span
              className={`min-w-0 flex-1 text-sm leading-relaxed font-semibold transition-colors duration-300 sm:text-base ${
                isOpen ? "text-primary" : "text-foreground"
              }`}
            >
              {faq.question}
            </span>

            <motion.span
              aria-hidden="true"
              animate={{ rotate: reduce ? 0 : isOpen ? 180 : 0 }}
              transition={{ duration: reduce ? 0 : 0.4, ease }}
              className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                isOpen
                  ? "border-primary/30 bg-primary/10 text-primary"
                  : "border-border bg-background text-muted"
              }`}
            >
              {isOpen ? <Minus size={16} /> : <Plus size={16} />}
            </motion.span>
          </button>
        </h3>

        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          aria-hidden={!isOpen}
        >
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                initial={{
                  height: reduce ? "auto" : 0,
                  opacity: reduce ? 1 : 0,
                }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduce ? 0 : 0.4, ease }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-6 sm:pr-8 sm:pl-[104px]">
                  <div className="mb-4 h-px bg-linear-to-r from-primary/30 to-transparent" />
                  <span className="mb-3 inline-flex rounded-md border border-primary/10 bg-primary/5 px-2 py-1 font-mono text-[9px] tracking-wider text-primary uppercase">
                    {faq.category}
                  </span>
                  <motion.p
                    initial={reduce ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: reduce ? 0 : 0.12,
                      duration: 0.4,
                      ease,
                    }}
                    className="text-sm leading-[1.85] text-muted"
                  >
                    {faq.answer}
                  </motion.p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
};

/* ---------------------------------- */
/* 3D Orbit Selector                  */
/* ---------------------------------- */

const ORBIT_RX = 150;
const ORBIT_RY = 46;

interface OrbitProps {
  activeQuestion: string | null;
  onSelect: (question: string) => void;
}

const OrbitSelector = ({ activeQuestion, onSelect }: OrbitProps) => {
  const reduce = useReducedMotion();
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const angle = useRef(0);
  const hovered = useRef(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 110, damping: 18 });
  const springY = useSpring(rotateY, { stiffness: 110, damping: 18 });

  const activeFaq = faqs.find((f) => f.question === activeQuestion) ?? null;
  const ActiveIcon = activeFaq?.icon ?? HelpCircle;

  const place = () => {
    const n = faqs.length;
    nodeRefs.current.forEach((el, i) => {
      if (!el) return;
      const a = angle.current + (i / n) * Math.PI * 2;
      const x = Math.cos(a) * ORBIT_RX;
      const y = Math.sin(a) * ORBIT_RY;
      const depth = (Math.sin(a) + 1) / 2; // 0 back … 1 front
      const scale = 0.55 + depth * 0.5;
      el.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      el.style.opacity = String(0.35 + depth * 0.65);
      el.style.zIndex = depth > 0.5 ? "30" : "5";
    });
  };

  useAnimationFrame((_, delta) => {
    if (!reduce && !hovered.current) angle.current += delta * 0.00035;
    place();
  });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width || !r.height) return;
    rotateX.set(-((e.clientY - r.top) / r.height - 0.5) * 30);
    rotateY.set(((e.clientX - r.left) / r.width - 0.5) * 34);
    hovered.current = true;
  };

  const onLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
    hovered.current = false;
  };

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        style={{ perspective: 1000 }}
        className="relative flex h-[320px] items-center justify-center"
      >
        {/* Ambient light + floor grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 size-56 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/15 blur-[90px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]"
          style={{ perspective: 400 }}
        >
          <div
            className="absolute inset-x-[-30%] bottom-0 h-[220%] origin-bottom bg-[linear-gradient(#C2F52720_1px,transparent_1px),linear-gradient(90deg,#C2F52720_1px,transparent_1px)] [background-size:28px_28px]"
            style={{ transform: "rotateX(75deg)" }}
          />
        </div>

        {/* Orbit rings */}
        <div
          aria-hidden="true"
          style={{ width: ORBIT_RX * 2, height: ORBIT_RY * 2 }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-primary/15"
        />
        <div
          aria-hidden="true"
          style={{ width: ORBIT_RX * 2 + 40, height: ORBIT_RY * 2 + 14 }}
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-dashed border-primary/10"
        />

        {/* Orbiting nodes */}
        <div className="absolute top-1/2 left-1/2 size-0">
          {faqs.map((faq, i) => {
            const Icon = faq.icon;
            const isActive = faq.question === activeQuestion;
            return (
              <button
                key={faq.question}
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                type="button"
                aria-label={`Jump to: ${faq.question}`}
                aria-pressed={isActive}
                onClick={() => onSelect(faq.question)}
                className={`absolute -top-5 -left-5 flex size-10 items-center justify-center rounded-xl border backdrop-blur-sm transition-[background-color,border-color,box-shadow,color] duration-300 focus-visible:outline-2 focus-visible:outline-primary ${
                  isActive
                    ? "border-primary bg-primary text-background shadow-[0_0_28px_#C2F527]"
                    : "border-primary/25 bg-surface/90 text-primary hover:border-primary/60 hover:shadow-[0_0_20px_#C2F52740]"
                }`}
              >
                <Icon size={17} strokeWidth={1.8} />
              </button>
            );
          })}
        </div>

        {/* Core emblem */}
        <motion.div
          style={{
            rotateX: reduce ? 0 : springX,
            rotateY: reduce ? 0 : springY,
            transformStyle: "preserve-3d",
          }}
          className="relative z-10 flex size-32 items-center justify-center"
        >
          {Array.from({ length: 7 }, (_, i) => (
            <div
              key={i}
              aria-hidden="true"
              style={{ transform: `translateZ(-${(i + 1) * 5}px)` }}
              className="absolute inset-0 rounded-[30px] border border-primary/20 bg-[#141417]"
            />
          ))}

          <motion.div
            animate={reduce ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative flex size-full items-center justify-center rounded-[30px] border border-primary/45 bg-linear-to-br from-primary/20 via-surface to-background shadow-[0_0_60px_#C2F52725,inset_0_0_30px_#C2F52710]"
          >
            <div className="absolute inset-2 rounded-[24px] border border-primary/10" />
            <div className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-primary to-transparent" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeFaq?.question ?? "idle"}
                initial={
                  reduce ? false : { opacity: 0, rotateY: 90, scale: 0.7 }
                }
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: reduce ? 0 : -90, scale: 0.7 }}
                transition={{ duration: reduce ? 0 : 0.3, ease }}
                style={{ transform: "translateZ(30px)" }}
              >
                <ActiveIcon
                  size={60}
                  strokeWidth={1.2}
                  className="text-primary drop-shadow-[0_0_18px_#C2F52760]"
                />
              </motion.div>
            </AnimatePresence>
            <span
              aria-hidden="true"
              className="absolute top-4 right-4 size-2 rounded-full bg-primary shadow-[0_0_10px_#C2F527]"
            />
          </motion.div>
        </motion.div>
      </div>

      <p
        aria-live="polite"
        className="mt-1 text-center font-mono text-[10px] tracking-wider text-muted uppercase"
      >
        {activeFaq ? activeFaq.category : "Pick a node to jump to a question"}
      </p>
    </div>
  );
};

/* ---------------------------------- */
/* Main FAQ Section                   */
/* ---------------------------------- */

const FAQ = () => {
  const reduce = useReducedMotion();

  const [openQuestion, setOpenQuestion] = useState<string | null>(
    faqs[0].question,
  );
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) =>
        (category === "All" || f.category === category) &&
        (!q ||
          f.question.toLowerCase().includes(q) ||
          f.answer.toLowerCase().includes(q)),
    );
  }, [category, query]);

  const toggleFAQ = (question: string) =>
    setOpenQuestion((prev) => (prev === question ? null : question));

  const jumpTo = (question: string) => {
    setCategory("All");
    setQuery("");
    setOpenQuestion(question);
    window.setTimeout(() => {
      document.getElementById(slug(question))?.scrollIntoView({
        behavior: reduce ? "auto" : "smooth",
        block: "center",
      });
    }, 80);
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative isolate scroll-mt-28 overflow-hidden"
    >
      {/* Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <motion.div
          animate={reduce ? undefined : { x: [0, 70, 0], y: [0, -30, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/3 left-0 size-[520px] rounded-full bg-primary/8 blur-[150px]"
        />
        <div className="absolute right-0 bottom-0 size-[380px] rounded-full bg-primary/5 blur-[140px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse,black,transparent_75%)]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          {/* Left */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: reduce ? 0 : 0.6, ease }}
            className="text-center lg:sticky lg:top-24 lg:text-left"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
              <MessageCircle size={14} className="text-primary" />
              <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
                Frequently Asked Questions
              </span>
            </div>

            <h2
              id="faq-heading"
              className="font-display text-4xl leading-[1.08] font-bold tracking-[-0.045em] sm:text-5xl lg:text-6xl"
            >
              Got questions?
              <span className="mt-1 block bg-linear-to-r from-primary via-[#E4FF8A] to-primary bg-clip-text text-transparent">
                We've got answers.
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-md text-sm leading-relaxed text-muted sm:text-base lg:mx-0">
              Everything you need to know about TokenWise, AI cost optimization,
              pricing calculations and smarter model selection.
            </p>

            <div className="mt-6">
              <OrbitSelector activeQuestion={openQuestion} onSelect={jumpTo} />
            </div>

            <div className="relative mt-6 overflow-hidden rounded-2xl border border-white/8 bg-surface/60 p-5 text-left backdrop-blur-sm">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-primary/10 blur-3xl"
              />
              <div className="relative flex items-start gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
                  <Calculator size={21} />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold">
                    Curious about the numbers?
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-muted">
                    Explore our pricing sources, calculation methods and
                    optimization assumptions.
                  </p>
                  <Link
                    to="/methodology"
                    className="group mt-4 inline-flex items-center gap-2 text-xs font-semibold text-primary"
                  >
                    Explore Methodology
                    <ArrowUpRight
                      size={14}
                      className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right */}
          <div className="min-w-0">
            {/* Search */}
            <div className="relative">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search questions and answers"
                aria-label="Search questions and answers"
                className="h-12 w-full rounded-2xl border border-white/8 bg-surface/70 pr-11 pl-11 text-sm text-foreground backdrop-blur-sm transition-colors outline-none placeholder:text-muted focus:border-primary/40 focus-visible:outline-2 focus-visible:outline-primary [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setQuery("")}
                  className="absolute top-1/2 right-3 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-primary"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {/* Category filter */}
            <div
              role="group"
              aria-label="Filter by category"
              className="mt-4 flex flex-wrap gap-2"
            >
              {categories.map((c) => {
                const active = category === c;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(c)}
                    className={`relative rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-primary ${
                      active
                        ? "border-primary/40 text-primary"
                        : "border-white/8 text-muted hover:border-primary/25 hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="faq-category-pill"
                        transition={{ duration: reduce ? 0 : 0.35, ease }}
                        className="absolute inset-0 -z-10 rounded-full bg-primary/10 shadow-[0_0_20px_#C2F52720]"
                      />
                    )}
                    {c}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 mb-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-2">
                <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]" />
                <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
                  Knowledge Base
                </span>
              </div>
              <span
                aria-live="polite"
                className="font-mono text-[10px] tracking-wider text-muted"
              >
                {String(visible.length).padStart(2, "0")} OF{" "}
                {String(faqs.length).padStart(2, "0")} QUESTIONS
              </span>
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial>
                {visible.map((faq, i) => (
                  <FAQItem
                    key={faq.question}
                    faq={faq}
                    number={i + 1}
                    isOpen={openQuestion === faq.question}
                    onToggle={() => toggleFAQ(faq.question)}
                  />
                ))}
              </AnimatePresence>

              {visible.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 bg-surface/40 p-10 text-center">
                  <p className="text-sm font-semibold">No matching questions</p>
                  <p className="mt-2 text-xs text-muted">
                    Try a different keyword or reset the filters.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setCategory("All");
                    }}
                    className="mt-5 rounded-full border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary transition-colors hover:bg-primary/15"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-primary/10 bg-primary/3 p-4">
              <ShieldCheck size={16} className="shrink-0 text-primary" />
              <p className="text-center text-xs leading-relaxed text-muted">
                Transparent assumptions. Informed decisions. Smarter AI
                spending.
              </p>
            </div>
          </div>
        </div>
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

export default FAQ;
