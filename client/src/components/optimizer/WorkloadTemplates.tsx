import {
  useState,
  type PointerEvent,
} from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  MessageSquare,
  FileText,
  Code2,
  Database,
  Bot,
  ScanText,
  ArrowUpRight,
  ArrowRight,
  Layers3,
  Sparkles,
  Activity,
  Zap,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";

import type {
  WorkloadInput,
} from "../../types/workload";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface WorkloadTemplatesProps {
  onSelect: (workload: Partial<WorkloadInput>) => void;
  disabled?: boolean;
}

interface WorkloadTemplate {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
  category: string;
  popular?: boolean;
  workload: Partial<WorkloadInput>;
}

/* ====================================================== */
/* WORKLOAD TEMPLATES                                     */
/* ====================================================== */

const TEMPLATES: WorkloadTemplate[] = [
  {
    id: "customer-support",
    number: "01",
    title: "Customer Support",
    description:
      "AI-powered customer conversations and automated support responses.",
    icon: MessageSquare,
    category: "CONVERSATIONAL AI",
    popular: true,

    workload: {
      name: "Customer Support",
      taskType: "chat",
      qualityTier: "medium",
      monthlyRequests: 100000,
      inputTokens: 2000,
      outputTokens: 500,
      repeatedPrefixPercentage: 40,
      batchEligiblePercentage: 0,
    },
  },

  {
    id: "document-processing",
    number: "02",
    title: "Document Processing",
    description:
      "Summarize reports, articles, documents and large volumes of text.",
    icon: FileText,
    category: "SUMMARIZATION",

    workload: {
      name: "Document Processing",
      taskType: "summarization",
      qualityTier: "medium",
      monthlyRequests: 50000,
      inputTokens: 8000,
      outputTokens: 800,
      repeatedPrefixPercentage: 15,
      batchEligiblePercentage: 70,
    },
  },

  {
    id: "code-assistant",
    number: "03",
    title: "Code Assistant",
    description:
      "Generate, explain, review and improve application source code.",
    icon: Code2,
    category: "DEVELOPER TOOLS",

    workload: {
      name: "Code Assistant",
      taskType: "code",
      qualityTier: "high",
      monthlyRequests: 25000,
      inputTokens: 3000,
      outputTokens: 1500,
      repeatedPrefixPercentage: 25,
      batchEligiblePercentage: 10,
    },
  },

  {
    id: "rag-application",
    number: "04",
    title: "RAG Application",
    description:
      "Knowledge retrieval and context-aware responses using external data.",
    icon: Database,
    category: "KNOWLEDGE SYSTEMS",

    workload: {
      name: "RAG Application",
      taskType: "rag",
      qualityTier: "high",
      monthlyRequests: 75000,
      inputTokens: 6000,
      outputTokens: 700,
      repeatedPrefixPercentage: 20,
      batchEligiblePercentage: 0,
    },
  },

  {
    id: "data-extraction",
    number: "05",
    title: "Data Extraction",
    description:
      "Classify content and extract structured information at scale.",
    icon: ScanText,
    category: "DATA INTELLIGENCE",

    workload: {
      name: "Data Extraction",
      taskType: "classification-extraction",
      qualityTier: "low",
      monthlyRequests: 200000,
      inputTokens: 500,
      outputTokens: 100,
      repeatedPrefixPercentage: 30,
      batchEligiblePercentage: 90,
    },
  },

  {
    id: "ai-agent",
    number: "06",
    title: "AI Agent Workflow",
    description:
      "Multi-step AI workflows, reasoning and autonomous task execution.",
    icon: Bot,
    category: "AGENTIC AI",

    workload: {
      name: "AI Agent Workflow",
      taskType: "agentic",
      qualityTier: "high",
      monthlyRequests: 40000,
      inputTokens: 5000,
      outputTokens: 2000,
      repeatedPrefixPercentage: 35,
      batchEligiblePercentage: 0,
    },
  },
];

/* ====================================================== */
/* FORMATTERS                                             */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const compactFormatter = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/* ====================================================== */
/* 3D TEMPLATE EMBLEM                                     */
/* ====================================================== */

const TemplateEmblem = ({
  icon: Icon,
  active,
}: {
  icon: LucideIcon;
  active: boolean;
}) => {
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="relative size-[76px] shrink-0"
      style={{ perspective: 700 }}
    >
      {/* Ambient glow */}

      <div
        className={`absolute inset-2 rounded-full bg-primary/15 blur-2xl transition-opacity duration-500 ${
          active ? "opacity-100" : "opacity-30"
        }`}
      />

      {/* Bottom depth layer */}

      <div className="absolute inset-x-2 top-4 bottom-0 rotate-12 rounded-2xl border border-primary/10 bg-primary/5" />

      {/* Middle depth layer */}

      <div className="absolute inset-x-1 top-2 bottom-2 -rotate-6 rounded-2xl border border-primary/15 bg-surface" />

      {/* Main processor surface */}

      <motion.div
        animate={
          reduceMotion
            ? undefined
            : {
                y: active ? -5 : 0,
                rotateZ: active ? -4 : 0,
              }
        }
        transition={{
          type: "spring",
          stiffness: 180,
          damping: 20,
        }}
        className="absolute inset-0 bottom-3 flex items-center justify-center rounded-2xl border border-primary/25 bg-linear-to-br from-surface to-background shadow-[0_5px_0_#C2F52710,0_10px_30px_#00000040]"
      >
        <div className="absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" />

        <Icon
          size={30}
          strokeWidth={1.5}
          className="text-primary drop-shadow-[0_0_10px_#C2F52735]"
        />
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* TEMPLATE METRIC                                        */
/* ====================================================== */

const TemplateMetric = ({
  label,
  value,
}: {
  label: string;
  value: number;
}) => (
  <div className="min-w-0 rounded-lg border border-border bg-background/50 p-3">
    <p className="text-[10px] text-muted">
      {label}
    </p>

    <p className="mt-2 font-mono text-sm font-semibold">
      {compactFormatter.format(value)}
    </p>
  </div>
);

/* ====================================================== */
/* INTERACTIVE TEMPLATE CARD                              */
/* ====================================================== */

interface TemplateCardProps {
  template: WorkloadTemplate;
  disabled: boolean;
  onSelect: () => void;
}

const TemplateCard = ({
  template,
  disabled,
  onSelect,
}: TemplateCardProps) => {
  const reduceMotion = useReducedMotion();

  const [hovered, setHovered] = useState(false);

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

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
      280px circle at ${mouseX}px ${mouseY}px,
      #C2F52712,
      transparent 80%
    )
  `;

  /* Pointer interaction */

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      reduceMotion ||
      disabled ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(
      -(y / rect.height - 0.5) * 7
    );

    rotateY.set(
      (x / rect.width - 0.5) * 7
    );
  };

  const resetTilt = () => {
    setHovered(false);

    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div
      style={{ perspective: 1000 }}
      className="h-full min-w-0"
    >
      <motion.article
        onPointerEnter={() => setHovered(true)}
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
        }}
        className="group relative isolate flex h-full min-w-0 flex-col overflow-hidden rounded-[22px] border border-border bg-linear-to-br from-surface to-background/80 p-5 shadow-[0_5px_0_#00000030,0_15px_40px_#00000020] transition-colors duration-300 hover:border-primary/25"
      >
        {/* Cursor spotlight */}

        {!reduceMotion && (
          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity group-hover:opacity-100"
          />
        )}

        {/* Technical background */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(#ffffff03_1px,transparent_1px),linear-gradient(90deg,#ffffff03_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(black,transparent_65%)]"
        />

        {/* Top edge illumination */}

        <div
          aria-hidden="true"
          className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-primary/30 to-transparent"
        />

        {/* Header */}

        <div className="flex items-start justify-between gap-3">
          <TemplateEmblem
            icon={template.icon}
            active={hovered && !disabled}
          />

          <div className="flex flex-col items-end gap-2">
            <span className="font-mono text-[10px] tracking-widest text-muted">
              TW / {template.number}
            </span>

            {template.popular && (
              <span className="inline-flex items-center gap-1 rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[8px] text-primary">
                <Sparkles size={10} />

                POPULAR
              </span>
            )}
          </div>
        </div>

        {/* Template information */}

        <div className="mt-5 flex-1">
          <p className="font-mono text-[9px] tracking-widest text-primary">
            {template.category}
          </p>

          <h3 className="mt-2 font-display text-lg font-semibold tracking-tight">
            {template.title}
          </h3>

          <p className="mt-3 text-xs leading-relaxed text-muted">
            {template.description}
          </p>
        </div>

        {/* Usage metrics */}

        <div className="mt-5 grid grid-cols-3 gap-2">
          <TemplateMetric
            label="Requests/mo"
            value={
              template.workload.monthlyRequests ?? 0
            }
          />

          <TemplateMetric
            label="Input/req"
            value={
              template.workload.inputTokens ?? 0
            }
          />

          <TemplateMetric
            label="Output/req"
            value={
              template.workload.outputTokens ?? 0
            }
          />
        </div>

        {/* Optimization potential */}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-primary/10 bg-primary/5 px-2 py-1.5 font-mono text-[9px] text-primary">
            {template.workload.repeatedPrefixPercentage}%
            PREFIX
          </span>

          <span className="rounded-md border border-border bg-background/40 px-2 py-1.5 font-mono text-[9px] text-muted">
            {template.workload.batchEligiblePercentage}%
            BATCH
          </span>
        </div>

        {/* Template action */}

        <motion.button
          type="button"
          disabled={disabled}
          onClick={onSelect}
          aria-label={`Use ${template.title} template`}
          whileTap={
            reduceMotion || disabled
              ? undefined
              : { scale: 0.98 }
          }
          className="mt-5 flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border border-primary/15 bg-primary/5 px-4 text-xs font-semibold text-primary transition-colors hover:border-primary/40 hover:bg-primary hover:text-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          Use Template

          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
          />
        </motion.button>
      </motion.article>
    </div>
  );
};

/* ====================================================== */
/* MAIN WORKLOAD TEMPLATES                                */
/* ====================================================== */

const WorkloadTemplates = ({
  onSelect,
  disabled = false,
}: WorkloadTemplatesProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.section
      id="workload-templates"
      aria-labelledby="templates-heading"
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.05,
      }}
      transition={{
        duration: reduceMotion ? 0 : 0.5,
        ease,
      }}
      className="relative isolate min-w-0 space-y-6"
    >
      {/* Section background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 left-1/2 -z-10 size-64 -translate-x-1/2 rounded-full bg-primary/5 blur-[100px]"
      />

      {/* Section heading */}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5">
            <Layers3
              size={13}
              className="text-primary"
            />

            <span className="font-mono text-[9px] tracking-widest text-primary">
              QUICK START LIBRARY
            </span>
          </div>

          <h2
            id="templates-heading"
            className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl"
          >
            Start smarter.
            <br />

            <span className="text-primary">
              Configure faster.
            </span>
          </h2>

          <p className="mt-3 max-w-lg text-xs leading-relaxed text-muted sm:text-sm">
            Explore predefined workload configurations
            for common AI applications. Choose a
            template and customize it to match your
            infrastructure.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-border bg-surface/60 px-4 py-3">
          <div className="flex size-9 items-center justify-center rounded-lg border border-primary/15 bg-primary/5 text-primary">
            <Activity size={18} />
          </div>

          <div>
            <p className="font-mono text-lg font-semibold text-primary">
              06
            </p>

            <p className="text-[9px] text-muted">
              READY-TO-USE TEMPLATES
            </p>
          </div>
        </div>
      </div>

      {/* Template grid */}

      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {TEMPLATES.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            disabled={disabled}
            onSelect={() => {
              if (!disabled) {
                onSelect({
                  ...template.workload,
                });
              }
            }}
          />
        ))}
      </div>

      {/* Template information */}

      <div className="relative isolate overflow-hidden rounded-2xl border border-primary/10 bg-linear-to-r from-primary/5 to-background/50 p-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/5 text-primary">
              <Zap size={20} />
            </div>

            <div>
              <h3 className="text-sm font-semibold">
                Your workload. Your configuration.
              </h3>

              <p className="mt-2 max-w-lg text-[11px] leading-relaxed text-muted">
                Templates contain illustrative usage
                values, not measured production data.
                Review the parameters and select your
                actual AI provider and model before
                saving.
              </p>
            </div>
          </div>

          <ArrowRight
            size={19}
            className="text-primary"
            aria-hidden="true"
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-3 border-t border-primary/10 pt-4">
          {[
            "Fully customizable",
            "All six task types",
            "No automatic submission",
          ].map((item) => (
            <span
              key={item}
              className="flex items-center gap-2 text-[10px] text-muted"
            >
              <CheckCircle2
                size={13}
                className="text-primary"
              />

              {item}
            </span>
          ))}
        </div>
      </div>
    </motion.section>
  );
};

export default WorkloadTemplates;