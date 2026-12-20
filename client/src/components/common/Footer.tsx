import { useState, type PointerEvent } from "react";

import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
} from "motion/react";

import {
  ArrowUpRight,
  ArrowUp,
  ArrowRight,
  Zap,
  ShieldCheck,
  Calculator,
  Layers3,
  Globe2,
  Code2,
  Heart,
} from "lucide-react";

import { Link } from "react-router-dom";

/* ---------------------------------- */
/* Footer Navigation                  */
/* ---------------------------------- */

const footerLinks = [
  {
    title: "Product",
    links: [
      { label: "Home", to: "/" },
      { label: "Cost Optimizer", to: "/optimizer" },
      { label: "Features", to: "/#features" },
      { label: "How It Works", to: "/#how-it-works" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Methodology", to: "/methodology" },
      { label: "Pricing Updates", to: "/pricing-updates" },
      { label: "Cost Simulator", to: "/#cost-preview" },
      { label: "Supported Providers", to: "/#providers" },
      { label: "FAQs", to: "/#faq" },
    ],
  },
  {
    title: "Transparency",
    links: [
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Calculation Rules", to: "/methodology#rules" },
      { label: "Optimization Strategies", to: "/methodology#strategies" },
      { label: "Cost Calculator", to: "/methodology#calculator" },
    ],
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------- */
/* Interactive Footer Link            */
/* ---------------------------------- */

interface FooterLinkProps {
  label: string;
  to: string;
}

const FooterLink = ({ label, to }: FooterLinkProps) => {
  return (
    <Link
      to={to}
      className="group inline-flex min-h-8 items-center gap-2 text-sm text-muted transition-colors duration-300 hover:text-primary"
    >
      <span className="relative">
        {label}

        <span
          aria-hidden="true"
          className="absolute -bottom-1 left-0 h-px w-0 bg-primary transition-all duration-300 group-hover:w-full motion-reduce:transition-none"
        />
      </span>

      <ArrowUpRight
        size={12}
        aria-hidden="true"
        className="-translate-x-1 translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transform-none"
      />
    </Link>
  );
};

/* ---------------------------------- */
/* Back To Top Button                 */
/* ---------------------------------- */

const BackToTop = () => {
  const reduceMotion = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "instant" : "smooth",
    });
  };

  return (
    <motion.button
      type="button"
      aria-label="Back to top"
      onClick={scrollToTop}
      whileHover={
        reduceMotion ? undefined : { y: -4 }
      }
      whileTap={
        reduceMotion ? undefined : { scale: 0.95 }
      }
      className="group relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-primary/25 bg-primary/5 text-primary transition-colors duration-300 hover:bg-primary hover:text-background"
    >
      <ArrowUp
        size={20}
        className="transition-transform duration-300 group-hover:-translate-y-0.5 motion-reduce:transform-none"
      />
    </motion.button>
  );
};

/* ---------------------------------- */
/* Interactive 3D Brand Wordmark       */
/* ---------------------------------- */

const BrandWordmark = () => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const springX = useSpring(rotateX, {
    stiffness: 100,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 100,
    damping: 22,
  });

  const spotlight = useMotionTemplate`
    radial-gradient(
      250px circle at ${mouseX}px ${mouseY}px,
      #E5FF96 0%,
      #C2F527 25%,
      #526615 55%,
      #25262B 85%
    )
  `;

  const handlePointerMove = (
    event: PointerEvent<HTMLDivElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mouseX.set(x);
    mouseY.set(y);

    rotateX.set(
      -(y / rect.height - 0.5) * 8
    );

    rotateY.set(
      (x / rect.width - 0.5) * 8
    );
  };

  const resetWordmark = () => {
    rotateX.set(0);
    rotateY.set(0);

    mouseX.set(-500);
    mouseY.set(-500);
  };

  return (
    <div
      aria-hidden="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetWordmark}
      style={{ perspective: 1400 }}
      className="relative isolate mt-12 select-none sm:mt-16"
    >
      {/* Ambient Reflection */}

      <div className="pointer-events-none absolute inset-x-20 bottom-0 h-20 rounded-full bg-primary/5 blur-[70px]" />

      {/* Wordmark Container */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 20 }
        }
        whileInView={{
          opacity: 1,
          y: 0,
        }}
        viewport={{ once: true }}
        transition={{
          duration: reduceMotion ? 0 : 0.8,
          ease,
        }}
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="relative text-center"
      >
        {/* Extruded Layers */}

        {[2, 4, 6, 8].map((depth) => (
          <div
            key={depth}
            style={{
              transform: `translateZ(-${depth}px)`,
            }}
            className="pointer-events-none absolute inset-0 font-display text-[clamp(3rem,13vw,11rem)] leading-[0.95] font-bold tracking-[-0.075em] text-[#11120D]"
          >
            TokenWise
          </div>
        ))}

        {/* Main Metallic Wordmark */}

        <div className="relative bg-linear-to-b from-[#45483C] via-[#292C24] to-[#11120F] bg-clip-text font-display text-[clamp(3rem,13vw,11rem)] leading-[0.95] font-bold tracking-[-0.075em] text-transparent">
          TokenWise
        </div>

        {/* Cursor-Reactive Neon Surface */}

        <motion.div
          style={{
            backgroundImage: spotlight,
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
          }}
          className="pointer-events-none absolute inset-0 font-display text-[clamp(3rem,13vw,11rem)] leading-[0.95] font-bold tracking-[-0.075em] text-transparent opacity-80"
        >
          TokenWise
        </motion.div>
      </motion.div>

      {/* Brand Reflection Line */}

      <div className="mx-auto mt-4 h-px w-4/5 bg-linear-to-r from-transparent via-primary/30 to-transparent" />
    </div>
  );
};

/* ---------------------------------- */
/* Optimization Status Panel          */
/* ---------------------------------- */

const StatusPanel = () => {
  return (
    <div className="relative isolate overflow-hidden rounded-2xl border border-primary/15 bg-primary/3 p-5">
      {/* Ambient Glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 size-36 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/20 bg-primary/8 text-primary">
          <Calculator size={21} strokeWidth={1.7} />
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold">
            Make every token count.
          </h3>

          <p className="mt-1 text-xs text-muted">
            Smarter AI spending starts here.
          </p>
        </div>
      </div>

      <Link
        to="/optimizer"
        className="group relative mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-primary px-4 text-xs font-bold text-background shadow-[0_0_20px_#C2F52715] transition-shadow hover:shadow-[0_0_30px_#C2F52735]"
      >
        <Zap size={15} fill="currentColor" />

        Start Optimizing

        <ArrowUpRight
          size={15}
          className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
        />
      </Link>
    </div>
  );
};

/* ---------------------------------- */
/* Main Footer Component              */
/* ---------------------------------- */

const Footer = () => {
  const reduceMotion = useReducedMotion();

  const [currentYear] = useState(() => new Date().getFullYear());

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const spotlight = useMotionTemplate`
    radial-gradient(
      400px circle at ${mouseX}px ${mouseY}px,
      #C2F52708,
      transparent 80%
    )
  `;

  const handlePointerMove = (
    event: PointerEvent<HTMLElement>
  ) => {
    if (
      reduceMotion ||
      event.pointerType !== "mouse"
    ) return;

    const rect =
      event.currentTarget.getBoundingClientRect();

    mouseX.set(event.clientX - rect.left);
    mouseY.set(event.clientY - rect.top);
  };

  const resetSpotlight = () => {
    mouseX.set(-500);
    mouseY.set(-500);
  };

  return (
    <footer
      onPointerMove={handlePointerMove}
      onPointerLeave={resetSpotlight}
      className="relative isolate overflow-hidden border-t border-white/8 bg-background"
    >
      {/* Interactive Background */}

      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 -z-10"
      />

      {/* Top Neon Border */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-primary/40 to-transparent"
      />

      {/* Ambient Lighting */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/2 h-64 w-3/4 -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]"
      />

      {/* Background Grid */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(#ffffff06_1px,transparent_1px)] [background-size:24px_24px] [mask-image:linear-gradient(transparent,black)]"
      />

      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 sm:pt-20">

        {/* Main Footer Grid */}

        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.8fr_0.9fr_1fr] lg:gap-10">

          {/* Brand Information */}

          <motion.div
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 15 }
            }
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true }}
            transition={{
              duration: reduceMotion ? 0 : 0.5,
              ease,
            }}
          >
            {/* Official Logo */}

            <Link
              to="/"
              aria-label="TokenWise home"
              className="inline-flex items-center"
            >
              <img
                src={`${import.meta.env.BASE_URL}logo.png`}
                alt="TokenWise"
                width={190}
                height={65}
                loading="lazy"
                decoding="async"
                className="h-auto w-[180px] object-contain sm:w-[190px]"
              />
            </Link>

            {/* Official Tagline */}

            <p className="mt-5 font-display text-xl font-semibold tracking-tight">
              Spend Less.{" "}

              <span className="text-primary">
                Build More.
              </span>
            </p>

            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted">
              Understand your AI spending, discover
              cost-saving opportunities and build more
              efficiently with transparent LLM cost
              optimization.
            </p>

            {/* Product Indicators */}

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-1.5 font-mono text-[10px] text-primary">
                <Globe2 size={12} />
                6 AI Providers
              </span>

              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-surface px-3 py-1.5 font-mono text-[10px] text-muted">
                <Layers3 size={12} />
                5 Strategies
              </span>
            </div>
          </motion.div>

          {/* Footer Navigation Groups */}

          {footerLinks.map((group, index) => (
            <motion.nav
              key={group.title}
              aria-label={`${group.title} footer navigation`}
              initial={
                reduceMotion
                  ? false
                  : { opacity: 0, y: 15 }
              }
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.5,
                delay: reduceMotion ? 0 : index * 0.08,
                ease,
              }}
            >
              <h3 className="mb-5 font-display text-sm font-semibold text-foreground">
                {group.title}
              </h3>

              <ul className="space-y-2">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      label={link.label}
                      to={link.to}
                    />
                  </li>
                ))}
              </ul>
            </motion.nav>
          ))}
        </div>

        {/* Secondary Information Row */}

        <div className="mt-12 grid items-center gap-6 border-t border-white/8 pt-8 lg:grid-cols-[1fr_320px]">

          {/* Transparency Information */}

          <div className="flex flex-wrap items-center gap-5 sm:gap-8">
            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-surface text-primary">
                <ShieldCheck size={19} />
              </div>

              <div>
                <p className="text-xs font-medium">
                  No account required
                </p>

                <p className="mt-1 text-[10px] text-muted">
                  Accessible cost analysis
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/8 bg-surface text-primary">
                <Code2 size={19} />
              </div>

              <div>
                <p className="text-xs font-medium">
                  Deterministic calculations
                </p>

                <p className="mt-1 text-[10px] text-muted">
                  Transparent assumptions
                </p>
              </div>
            </div>

            <Link
              to="/methodology"
              className="group inline-flex items-center gap-2 text-xs font-medium text-primary"
            >
              Learn more

              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-1 motion-reduce:transform-none"
              />
            </Link>
          </div>

          {/* Optimization Card */}

          <StatusPanel />
        </div>

        {/* Oversized Interactive Brand Typography */}

        <BrandWordmark />

        {/* Bottom Footer */}

        <div className="mt-8 flex flex-col items-center justify-between gap-5 border-t border-white/8 py-6 sm:flex-row">

          {/* Copyright */}

          <div className="text-center sm:text-left">
            <p className="text-xs text-muted">
              © {currentYear} TokenWise. All rights reserved.
            </p>

            <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] text-muted sm:justify-start">
              Built with

              <Heart
                size={11}
                fill="currentColor"
                className="text-primary"
              />

              for developers and innovators.
            </p>
          </div>

          {/* Bottom Navigation */}

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              to="/privacy"
              className="text-xs text-muted transition-colors hover:text-primary"
            >
              Privacy
            </Link>

            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-border"
            />

            <Link
              to="/methodology"
              className="text-xs text-muted transition-colors hover:text-primary"
            >
              Methodology
            </Link>

            <BackToTop />
          </div>
        </div>

        {/* Disclaimer */}

        <div className="border-t border-white/5 py-5">
          <p className="mx-auto max-w-4xl text-center text-[10px] leading-relaxed text-muted">
            TokenWise provides estimated LLM costs based on
            workload inputs, available pricing information and
            documented assumptions. Actual costs and savings
            may vary. TokenWise is not affiliated with the AI
            providers listed on this website.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;