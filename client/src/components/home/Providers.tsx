import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import { ArrowUpRight, Globe2, Layers3, Network, Zap } from "lucide-react";

import type { PointerEvent } from "react";

/* ---------------------------------- */
/* Provider Data                      */
/* ---------------------------------- */

const providers = [
  {
    name: "OpenAI",
    family: "GPT",
    logo: "openai.png",
    website: "https://openai.com",
  },
  {
    name: "Anthropic",
    family: "Claude",
    logo: "anthropic.png",
    website: "https://anthropic.com",
  },
  {
    name: "Google",
    family: "Gemini",
    logo: "gemini.png",
    website: "https://ai.google.dev",
  },
  {
    name: "Mistral AI",
    family: "Mistral",
    logo: "mistral.png",
    website: "https://mistral.ai",
  },
  {
    name: "DeepSeek",
    family: "DeepSeek",
    logo: "deepseek.png",
    website: "https://deepseek.com",
  },
  {
    name: "Groq",
    family: "Hosted Models",
    logo: "groq.png",
    website: "https://groq.com",
  },
];

type Provider = (typeof providers)[number];

/* ---------------------------------- */
/* Interactive 3D Provider Card       */
/* ---------------------------------- */

interface ProviderCardProps {
  provider: Provider;
  duplicate?: boolean;
}

const ProviderCard = ({ provider, duplicate = false }: ProviderCardProps) => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(-200);
  const mouseY = useMotionValue(-200);

  const springX = useSpring(rotateX, {
    stiffness: 180,
    damping: 20,
  });

  const springY = useSpring(rotateY, {
    stiffness: 180,
    damping: 20,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      180px circle at ${mouseX}px ${mouseY}px,
      #C2F52718,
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

    rotateX.set(-(y / rect.height - 0.5) * 16);
    rotateY.set((x / rect.width - 0.5) * 16);
  };

  const resetCard = () => {
    rotateX.set(0);
    rotateY.set(0);
    mouseX.set(-200);
    mouseY.set(-200);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetCard}
      className="shrink-0"
      style={{ perspective: 900 }}
    >
      <motion.div
        style={{
          rotateX: springX,
          rotateY: springY,
          transformStyle: "preserve-3d",
        }}
        className="group relative isolate w-[235px] rounded-2xl border border-white/8 bg-surface/80 shadow-[0_10px_30px_#00000030] transition-colors duration-300 hover:border-primary/35 sm:w-[270px]"
      >
        {/* Interactive Spotlight */}

        <motion.div
          aria-hidden="true"
          style={{ background: spotlight }}
          className="pointer-events-none absolute inset-0 -z-10 rounded-2xl"
        />

        {/* Top Reflection */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-white/20 to-transparent transition-colors group-hover:via-primary/70"
        />

        <a
          href={provider.website}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={duplicate ? -1 : 0}
          aria-hidden={duplicate || undefined}
          aria-label={`Visit ${provider.name} website`}
          className="relative flex min-h-26 items-center gap-4 rounded-2xl p-4"
        >
          {/* Provider Logo */}

          <motion.div
            style={{
              translateZ: reduceMotion ? 0 : 20,
            }}
            className="relative flex size-14 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-background shadow-[0_5px_15px_#00000040] transition-colors duration-300 group-hover:border-primary/25"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 rounded-xl bg-primary/5 opacity-0 blur-lg transition-opacity group-hover:opacity-100"
            />

            <img
              src={`${import.meta.env.BASE_URL}providers/${provider.logo}`}
              alt=""
              width={30}
              height={30}
              loading="lazy"
              draggable={false}
              className="relative size-7 object-contain grayscale transition-[filter] duration-500 group-hover:grayscale-0"
            />
          </motion.div>

          {/* Provider Information */}

          <motion.div
            style={{
              translateZ: reduceMotion ? 0 : 12,
            }}
            className="min-w-0 flex-1"
          >
            <h3 className="font-display text-base font-semibold tracking-tight text-foreground transition-colors group-hover:text-primary">
              {provider.name}
            </h3>

            <p className="mt-1 font-mono text-[10px] tracking-wider text-muted uppercase">
              {provider.family}
            </p>
          </motion.div>

          {/* External Link */}

          <ArrowUpRight
            size={16}
            aria-hidden="true"
            className="shrink-0 text-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transform-none"
          />
        </a>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Infinite Marquee                   */
/* ---------------------------------- */

interface MarqueeProps {
  reverse?: boolean;
  duration?: number;
}

const Marquee = ({ reverse = false, duration = 35 }: MarqueeProps) => {
  const reduceMotion = useReducedMotion();

  const orderedProviders = reverse ? [...providers].reverse() : providers;

  return (
    <div className="tw-marquee relative overflow-hidden py-3">
      <div
        className="tw-marquee-track flex w-max"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : "normal",
          animationPlayState: reduceMotion ? "paused" : undefined,
        }}
      >
        {/* Original Group */}

        <div className="flex shrink-0 gap-4 pr-4">
          {orderedProviders.map((provider) => (
            <ProviderCard key={provider.name} provider={provider} />
          ))}
        </div>

        {/* Duplicate Group for Seamless Loop */}

        <div aria-hidden="true" className="flex shrink-0 gap-4 pr-4">
          {orderedProviders.map((provider) => (
            <ProviderCard
              key={`${provider.name}-duplicate`}
              provider={provider}
              duplicate
            />
          ))}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------- */
/* Provider Highlights                */
/* ---------------------------------- */

const highlights = [
  {
    icon: Globe2,
    value: "06",
    label: "AI Providers",
  },
  {
    icon: Layers3,
    value: "03",
    label: "Model Tiers",
  },
  {
    icon: Network,
    value: "05",
    label: "Optimization Strategies",
  },
];

/* ---------------------------------- */
/* Main Providers Section             */
/* ---------------------------------- */

const Providers = () => {
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="providers"
      aria-labelledby="providers-heading"
      className="relative isolate scroll-mt-28 overflow-hidden py-8 sm:py-10"
    >
      {/* Background Lighting */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute top-1/2 left-1/2 h-60 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/4 blur-[120px]" />

        <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse,black,transparent_75%)]" />
      </div>

      {/* Section Heading */}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
        }}
        className="mx-auto max-w-3xl px-5 text-center"
      >
        {/* Section Badge */}

        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2">
          <Network size={14} className="text-primary" />

          <span className="font-mono text-[10px] tracking-[0.18em] text-primary uppercase">
            Multi-provider intelligence
          </span>
        </div>

        {/* Heading */}

        <h2
          id="providers-heading"
          className="font-display text-3xl leading-tight font-bold tracking-tight sm:text-5xl"
        >
          Every model.
          <br className="sm:hidden" />
          <span className="text-primary"> One optimizer.</span>
        </h2>

        {/* Description */}

        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Compare leading AI providers and discover the right balance between
          performance, quality, and cost — all in one place.
        </p>
      </motion.div>

      {/* Infinite Marquee */}

      <div className="relative mx-auto mt-10 max-w-[1600px] sm:mt-12">
        {/* Gradient Edge Masking */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-20 bg-linear-to-r from-background to-transparent sm:block lg:w-40"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-20 hidden w-20 bg-linear-to-l from-background to-transparent sm:block lg:w-40"
        />

        {/* First Row */}

        <Marquee duration={35} />

        {/* Second Row */}

        <Marquee reverse duration={42} />
      </div>

      {/* Provider Highlights */}

      <div className="mx-auto mt-10 max-w-4xl px-5 sm:mt-12">
        <div className="relative grid grid-cols-1 divide-y divide-border overflow-hidden rounded-2xl border border-white/8 bg-surface/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
          />

          {highlights.map(({ icon: Icon, value, label }, index) => (
            <motion.div
              key={label}
              initial={reduceMotion ? false : { opacity: 0, y: 15 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.4,
                delay: reduceMotion ? 0 : index * 0.1,
              }}
              className="group relative flex items-center justify-center gap-4 p-6 transition-colors hover:bg-primary/3"
            >
              <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/15 bg-primary/5 text-primary transition-shadow group-hover:shadow-[0_0_20px_#C2F52720]">
                <Icon size={20} strokeWidth={1.7} />
              </div>

              <div>
                <div className="font-mono text-2xl font-semibold tracking-tight text-primary">
                  {value}
                </div>

                <p className="mt-1 text-xs text-muted">{label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Supporting Message */}

      <div className="mt-7 flex items-center justify-center gap-2 px-5 text-center">
        <Zap size={14} className="shrink-0 text-primary" />

        <p className="font-mono text-[10px] tracking-wider text-muted uppercase">
          Provider-independent cost optimization
        </p>
      </div>

      {/* Bottom Divider */}

      <div
        aria-hidden="true"
        className="mx-auto mt-10 h-px max-w-6xl bg-linear-to-r from-transparent via-primary/15 to-transparent sm:mt-12"
      />

      {/* Marquee Animation Styles */}

      <style>{`
        @keyframes tw-marquee-scroll {
          from {
            transform: translateX(0);
          }

          to {
            transform: translateX(-50%);
          }
        }

        .tw-marquee-track {
          animation-name: tw-marquee-scroll;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        .tw-marquee:hover .tw-marquee-track,
        .tw-marquee:focus-within .tw-marquee-track {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .tw-marquee {
            overflow-x: auto;
          }

          .tw-marquee-track {
            animation: none !important;
          }

          .tw-marquee-track > div:nth-child(2) {
            display: none;
          }
        }

        @media (max-width: 640px) {
          .tw-marquee {
            overflow-x: auto;
            scrollbar-width: none;
          }

          .tw-marquee::-webkit-scrollbar {
            display: none;
          }

          .tw-marquee-track {
            animation: none;
          }

          .tw-marquee-track > div:nth-child(2) {
            display: none;
          }
        }
      `}</style>
    </section>
  );
};

export default Providers;
