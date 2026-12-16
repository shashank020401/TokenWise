import { useEffect, useRef, useState, type PointerEvent } from "react";

import {
  motion,
  AnimatePresence,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";

import {
  ArrowUpRight,
  ArrowRight,
  Menu,
  X,
  House,
  Calculator,
  BookOpen,
  Zap,
  ShieldCheck,
} from "lucide-react";

import { Link, NavLink, useLocation } from "react-router-dom";

/* File lives at public/logo.png */
const LOGO_SRC = `${import.meta.env.BASE_URL}logo.png`;

const navLinks = [
  { name: "Home", path: "/", icon: House },
  { name: "Optimizer", path: "/optimizer", icon: Calculator },
  { name: "Methodology", path: "/methodology", icon: BookOpen },
];

/* Floating particles inside the bar */
const PARTICLES = [
  { left: "12%", top: "70%", size: 3, delay: 0 },
  { left: "27%", top: "25%", size: 2, delay: 1.2 },
  { left: "44%", top: "78%", size: 2, delay: 0.6 },
  { left: "61%", top: "20%", size: 3, delay: 2 },
  { left: "73%", top: "72%", size: 2, delay: 1.6 },
  { left: "90%", top: "30%", size: 2, delay: 0.3 },
];

/* Sparks that burst from the CTA on hover */
const SPARKS = [
  { x: -18, y: -22 },
  { x: 22, y: -26 },
  { x: 58, y: -18 },
  { x: -52, y: 16 },
  { x: 30, y: 24 },
  { x: 70, y: 12 },
];

/* ---------------------------------- */
/* Pointer tilt + glare hook          */
/* ---------------------------------- */

const useTilt = (maxX: number, maxY: number) => {
  const reduceMotion = useReducedMotion();

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const smoothX = useSpring(px, { stiffness: 160, damping: 18 });
  const smoothY = useSpring(py, { stiffness: 160, damping: 18 });

  const rotateX = useTransform(smoothY, [0, 1], [maxX, -maxX]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxY, maxY]);
  const glareX = useTransform(smoothX, (v) => `${v * 100}%`);
  const glareY = useTransform(smoothY, (v) => `${v * 100}%`);

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    px.set(Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)));
    py.set(Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)));
  };

  const onPointerLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return { rotateX, rotateY, glareX, glareY, onPointerMove, onPointerLeave };
};

/* ---------------------------------- */
/* Extruded 3D Logo                   */
/* ---------------------------------- */

const BrandLogo = () => {
  const reduceMotion = useReducedMotion();
  const tilt = useTilt(12, 12);
  const imageClass =
    "h-auto w-[150px] object-contain sm:w-[190px]";

  return (
    <Link
      to="/"
      aria-label="TokenWise home"
      onPointerMove={tilt.onPointerMove}
      onPointerLeave={tilt.onPointerLeave}
      className="group/logo relative block shrink-0 rounded-xl"
      style={{ perspective: 500 }}
    >
      {/* Breathing glow */}
      <motion.span
        aria-hidden="true"
        animate={{ opacity: 0.35 }}
        transition={{
          duration: reduceMotion ? 0 : 3,
          repeat: 0,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -inset-2 rounded-full bg-primary/20 blur-2xl"
      />

      {/* Idle 3D swing */}
      <motion.div
        animate={{ rotateY: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 6,
          repeat: 0,
          ease: "easeInOut",
        }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Pointer tilt */}
        <motion.div
          style={{
            rotateX: tilt.rotateX,
            rotateY: tilt.rotateY,
            transformStyle: "preserve-3d",
          }}
          className="relative"
        >
          {/* Stacked copies give the logo real thickness */}
          {[5, 4, 3, 2, 1].map((layer) => (
            <img
              key={layer}
              src={LOGO_SRC}
              alt=""
              aria-hidden="true"
              draggable={false}
              className={`pointer-events-none absolute inset-0 opacity-70 brightness-[0.3] ${imageClass}`}
              style={{ transform: `translateZ(${-layer * 2}px)` }}
            />
          ))}

          <img
            src={LOGO_SRC}
            alt="TokenWise — Spend Less. Build More."
            width={272}
            height={84}
            draggable={false}
            className={`relative ${imageClass}`}
          />

          {/* Light sweep clipped to the logo shape */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{
              transform: "translateZ(1px)",
              maskImage: `url(${LOGO_SRC})`,
              WebkitMaskImage: `url(${LOGO_SRC})`,
              maskSize: "contain",
              WebkitMaskSize: "contain",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
              maskPosition: "center",
              WebkitMaskPosition: "center",
            }}
          >
            <span className="absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/80 to-transparent transition-transform duration-1000 group-hover/logo:translate-x-full motion-reduce:hidden" />
          </span>
        </motion.div>
      </motion.div>
    </Link>
  );
};

/* ---------------------------------- */
/* 3D Magnetic CTA with sparks        */
/* ---------------------------------- */

const OptimizeButton = () => {
  const reduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 250, damping: 18 });
  const springY = useSpring(y, { stiffness: 250, damping: 18 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;

    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left - rect.width / 2) * 0.2);
    y.set((event.clientY - rect.top - rect.height / 2) * 0.25);
  };

  return (
    <div
      onPointerEnter={(event) => setIsHovered(event.pointerType === "mouse")}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        setIsHovered(false);
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div style={{ x: springX, y: springY }} className="relative">
        {/* Sparks */}
        {!reduceMotion &&
          SPARKS.map((spark, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={false}
              animate={
                isHovered
                  ? {
                      x: spark.x,
                      y: spark.y,
                      opacity: [0, 1, 0],
                      scale: [0, 1, 0],
                    }
                  : { x: 0, y: 0, opacity: 0, scale: 0 }
              }
              transition={{
                duration: 0.9,
                delay: i * 0.07,
                repeat: 0,
              }}
              className="pointer-events-none absolute top-1/2 left-1/2 size-1.5 rounded-full bg-primary shadow-[0_0_8px_#C2F527]"
            />
          ))}

        {/* Solid 3D base */}
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-1.5 rounded-full bg-[color-mix(in_srgb,#C2F527_42%,black)] shadow-[0_14px_30px_#C2F52745]"
        />

        <Link
          to="/optimizer"
          className="group/cta relative inline-flex min-h-11 items-center justify-center gap-2.5 overflow-hidden rounded-full bg-linear-to-b from-[color-mix(in_srgb,#C2F527_70%,white)] to-primary px-5 text-sm font-bold text-background shadow-[inset_0_1px_0_#ffffffb0,inset_0_-3px_6px_#00000025] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-1.5"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-white/70 to-transparent transition-transform duration-700 group-hover/cta:translate-x-full motion-reduce:hidden"
          />

          <Zap size={15} fill="currentColor" className="relative" />
          <span className="relative whitespace-nowrap">Optimize Now</span>
          <ArrowUpRight
            size={16}
            strokeWidth={2.4}
            className="relative transition-transform duration-300 group-hover/cta:rotate-45"
          />
        </Link>
      </motion.div>
    </div>
  );
};

/* ---------------------------------- */
/* Desktop links with liquid pill     */
/* ---------------------------------- */

const DesktopLinks = () => {
  const reduceMotion = useReducedMotion();
  const { pathname } = useLocation();
  const [hovered, setHovered] = useState<string | null>(null);

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 28 };

  return (
    <div
      onPointerLeave={() => setHovered(null)}
      className="relative hidden items-center gap-1 rounded-full border border-white/8 bg-background/70 p-1.5 shadow-[inset_0_3px_10px_#00000090,0_1px_0_#ffffff12] lg:flex"
    >
      {navLinks.map((link) => {
        const Icon = link.icon;
        const isActive = pathname === link.path;

        return (
          <motion.div
            key={link.path}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { y: 1, scale: 0.96 }}
            onPointerEnter={() => setHovered(link.path)}
          >
            <NavLink
              to={link.path}
              end={link.path === "/"}
              className={`group relative flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-medium transition-colors duration-300 ${
                isActive
                  ? "text-background"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {hovered === link.path && !isActive && (
                <motion.span
                  layoutId="tokenwise-hover-pill"
                  transition={spring}
                  className="absolute inset-0 rounded-full border border-white/10 bg-white/8 shadow-[0_6px_14px_#00000070]"
                />
              )}

              {isActive && (
                <motion.span
                  layoutId="tokenwise-active-pill"
                  transition={spring}
                  className="absolute inset-0 rounded-full bg-primary shadow-[0_4px_0_color-mix(in_srgb,#C2F527_42%,black),0_8px_22px_#C2F52755,inset_0_1px_0_#ffffff90]"
                />
              )}

              <Icon
                size={15}
                strokeWidth={2}
                className="relative transition-transform duration-500 motion-safe:group-hover:[transform:rotateY(360deg)]"
              />
              <span className="relative">{link.name}</span>
            </NavLink>
          </motion.div>
        );
      })}
    </div>
  );
};

/* ---------------------------------- */
/* Main Navbar                        */
/* ---------------------------------- */

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 30);
  const [isHidden, setIsHidden] = useState(false);
  const { key: locationKey } = useLocation();
  const [menu, setMenu] = useState({ key: locationKey, open: false });
  const isMenuOpen = menu.key === locationKey && menu.open;
  const reduceMotion = useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const lastScrollY = useRef(window.scrollY);

  const tilt = useTilt(3, 2);
  const glare = useMotionTemplate`radial-gradient(320px circle at ${tilt.glareX} ${tilt.glareY}, rgba(194,245,39,0.2), transparent 70%)`;

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 25 });

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY.current;

      setIsScrolled(currentScrollY > 30);

      if (isMenuOpen || currentScrollY <= 100) {
        setIsHidden(false);
      } else if (Math.abs(scrollDelta) > 5) {
        setIsHidden(scrollDelta > 0);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenu({ key: locationKey, open: false });
        menuButtonRef.current?.focus();
      }
    };

    const handleOutside = (event: globalThis.PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setMenu({ key: locationKey, open: false });
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutside);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutside);
    };
  }, [isMenuOpen, locationKey]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleResize = () => {
      if (mediaQuery.matches) setMenu({ key: locationKey, open: false });
    };

    mediaQuery.addEventListener("change", handleResize);
    return () => mediaQuery.removeEventListener("change", handleResize);
  }, [locationKey]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full px-3 pt-4 sm:px-6 sm:pt-6"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -60, scale: 0.9 }}
        animate={{
          opacity: isHidden ? 0 : 1,
          y: isHidden ? "-120%" : 0,
          scale: 1,
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 140, damping: 16 }
        }
        className="relative mx-auto max-w-6xl"
      >
        <div
          onPointerMove={tilt.onPointerMove}
          onPointerLeave={tilt.onPointerLeave}
          style={{ perspective: 1100 }}
        >
          <motion.nav
            aria-label="Main navigation"
            style={{
              rotateX: tilt.rotateX,
              rotateY: tilt.rotateY,
              transformStyle: "preserve-3d",
            }}
            className={`group/bar relative flex items-center justify-between gap-4 px-4 transition-[padding] duration-300 sm:px-6 ${
              isScrolled ? "py-2" : "py-3.5"
            }`}
          >
            {/* Slab layers under the glass */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-5 inset-y-0 rounded-full bg-primary/25 blur-md"
              style={{ transform: "translateZ(-30px) translateY(14px)" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border border-primary/20 bg-background"
              style={{ transform: "translateZ(-12px) translateY(5px)" }}
            />

            {/* Glass face: aurora, particles, glare */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 overflow-hidden rounded-full border backdrop-blur-xl transition-colors duration-500 ${
                isScrolled
                  ? "border-primary/20 bg-background/95"
                  : "border-white/12 bg-surface/80"
              }`}
            >
              <motion.span
                animate={
                  reduceMotion ? undefined : { x: ["-60%", "420%", "-60%"] }
                }
                transition={{
                  duration: 14,
                  repeat: 0,
                  ease: "easeInOut",
                }}
                className="absolute -top-10 left-0 h-28 w-1/5 rounded-full bg-primary/15 blur-3xl"
              />

              {!reduceMotion &&
                PARTICLES.map((p) => (
                  <motion.span
                    key={p.left}
                    animate={{ y: [0, -12, 0], opacity: [0.15, 0.8, 0.15] }}
                    transition={{
                      duration: 4,
                      delay: p.delay,
                      repeat: 0,
                    }}
                    className="absolute rounded-full bg-primary"
                    style={{
                      left: p.left,
                      top: p.top,
                      width: p.size,
                      height: p.size,
                    }}
                  />
                ))}

              <motion.span
                style={{ background: glare }}
                className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/bar:opacity-100"
              />

              <span className="absolute inset-x-16 top-0 h-px bg-linear-to-r from-transparent via-white/40 to-transparent" />
            </div>

            {/* Light beam running around the border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-full p-[1.5px]"
              style={{
                mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                maskComposite: "exclude",
                WebkitMaskComposite: "xor",
              }}
            >
              <motion.span
                animate={reduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 6, repeat: 0, ease: "linear" }}
                style={{ x: "-50%", y: "-50%" }}
                className="absolute top-1/2 left-1/2 block aspect-square w-[110%] bg-[conic-gradient(transparent_0_20%,#C2F527_27%,transparent_32%_70%,#C2F527_77%,transparent_82%)]"
              />
            </div>

            {/* Scroll progress */}
            <motion.div
              aria-hidden="true"
              style={{ scaleX: reduceMotion ? scrollYProgress : progress }}
              className="pointer-events-none absolute inset-x-10 bottom-0 h-0.5 origin-left rounded-full bg-primary shadow-[0_0_12px_#C2F527]"
            />

            {/* Content floats above the glass at different depths */}
            <div className="relative shrink-0 [transform-style:preserve-3d] [transform:translateZ(30px)]">
              <BrandLogo />
            </div>

            <div className="hidden [transform:translateZ(22px)] lg:block">
              <DesktopLinks />
            </div>

            <div className="relative hidden shrink-0 items-center gap-4 [transform:translateZ(34px)] lg:flex">
              <div className="hidden items-center gap-2 xl:flex">
                <span className="relative flex size-2">
                  <span
                    aria-hidden="true"
                    className="absolute size-full animate-ping rounded-full bg-primary opacity-50 motion-reduce:animate-none"
                  />
                  <span className="relative size-2 rounded-full bg-primary shadow-[0_0_10px_#C2F527]" />
                </span>
                <span className="font-mono text-[10px] tracking-wide text-muted uppercase">
                  Free Tool
                </span>
              </div>

              <OptimizeButton />
            </div>

            {/* Mobile actions */}
            <div className="relative flex items-center gap-3 [transform:translateZ(26px)] lg:hidden">
              <div className="hidden sm:block">
                <OptimizeButton />
              </div>

              <motion.button
                ref={menuButtonRef}
                type="button"
                whileTap={reduceMotion ? undefined : { scale: 0.9, y: 3 }}
                onClick={() => setMenu({ key: locationKey, open: !isMenuOpen })}
                aria-label={
                  isMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={isMenuOpen}
                aria-controls={isMenuOpen ? "mobile-navigation" : undefined}
                className="flex size-11 items-center justify-center rounded-full border border-primary/25 bg-background text-foreground shadow-[0_4px_0_#00000090,inset_0_1px_0_#ffffff25] transition-colors hover:text-primary"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isMenuOpen ? "close" : "open"}
                    initial={reduceMotion ? false : { opacity: 0, rotate: -90 }}
                    animate={{ opacity: 1, rotate: 0 }}
                    exit={{ opacity: 0, rotate: reduceMotion ? 0 : 90 }}
                    transition={{ duration: reduceMotion ? 0 : 0.15 }}
                  >
                    {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </div>
          </motion.nav>
        </div>

        {/* Mobile menu: 3D fold-down with flipping cards */}
        <div
          className="absolute inset-x-0 top-[calc(100%+16px)] lg:hidden"
          style={{ perspective: 1000 }}
        >
          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                id="mobile-navigation"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, rotateX: -70, scale: 0.9 }
                }
                animate={{ opacity: 1, rotateX: 0, scale: 1 }}
                exit={{ opacity: 0, rotateX: reduceMotion ? 0 : -50 }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 210, damping: 20 }
                }
                style={{ transformOrigin: "top center" }}
                className="max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-3xl border border-primary/25 bg-surface/98 p-4 shadow-[0_8px_0_#00000080,0_35px_80px_#000000b0] backdrop-blur-xl"
              >
                <div className="flex items-center justify-between px-3 pt-1 pb-4">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-muted uppercase">
                    Explore TokenWise
                  </span>
                  <span className="size-2 rounded-full bg-primary shadow-[0_0_10px_#C2F527]" />
                </div>

                <nav
                  aria-label="Mobile navigation"
                  className="flex flex-col gap-3"
                >
                  {navLinks.map((link, index) => {
                    const Icon = link.icon;

                    return (
                      <motion.div
                        key={link.path}
                        initial={
                          reduceMotion
                            ? false
                            : { opacity: 0, rotateX: -90, y: -10 }
                        }
                        animate={{ opacity: 1, rotateX: 0, y: 0 }}
                        transition={{
                          delay: reduceMotion ? 0 : 0.1 + index * 0.09,
                          type: "spring",
                          stiffness: 220,
                          damping: 18,
                        }}
                        style={{ transformPerspective: 700 }}
                      >
                        <NavLink
                          to={link.path}
                          end={link.path === "/"}
                          onClick={() => setMenu({ key: locationKey, open: false })}
                          className={({ isActive }) =>
                            `flex min-h-15 items-center justify-between rounded-2xl border px-3 text-sm font-semibold shadow-[0_4px_0_#00000070,inset_0_1px_0_#ffffff12] transition-transform active:translate-y-1 ${
                              isActive
                                ? "border-primary bg-primary text-background"
                                : "border-white/8 bg-background/60 text-muted"
                            }`
                          }
                        >
                          <span className="flex items-center gap-3">
                            <span className="flex size-10 items-center justify-center rounded-xl border border-current/20 bg-current/10">
                              <Icon size={18} />
                            </span>
                            {link.name}
                          </span>
                          <ArrowUpRight size={17} />
                        </NavLink>
                      </motion.div>
                    );
                  })}
                </nav>

                <Link
                  to="/optimizer"
                  onClick={() => setMenu({ key: locationKey, open: false })}
                  className="group mt-5 flex min-h-13 items-center justify-center gap-3 rounded-full bg-primary px-5 text-sm font-bold text-background shadow-[0_5px_0_color-mix(in_srgb,#C2F527_42%,black),0_14px_34px_#C2F52735] transition-transform active:translate-y-1"
                >
                  <Zap size={17} fill="currentColor" />
                  Optimize Now
                  <ArrowRight
                    size={18}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>

                <div className="mt-5 flex items-center justify-center gap-2">
                  <ShieldCheck size={15} className="text-primary" />
                  <span className="font-mono text-[10px] tracking-wider text-muted">
                    FREE · NO LOGIN REQUIRED
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </header>
  );
};

export default Navbar;
