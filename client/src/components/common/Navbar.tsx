import { useEffect, useRef, useState, type PointerEvent } from "react";

import {
  motion,
  AnimatePresence,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useReducedMotion,
  useScroll,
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
  Command,
  ChevronRight,
} from "lucide-react";

import { Link, NavLink, useLocation } from "react-router-dom";

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

const navLinks = [
  {
    label: "Home",
    path: "/",
    icon: House,
  },
  {
    label: "Optimizer",
    path: "/optimizer",
    icon: Calculator,
  },
  {
    label: "Methodology",
    path: "/methodology",
    icon: BookOpen,
  },
];

/* ====================================================== */
/* INTERACTIVE 3D BRAND LOGO                              */
/* ====================================================== */

const BrandLogo = () => {
  const reduceMotion = useReducedMotion();

  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springX = useSpring(rotateX, {
    stiffness: 160,
    damping: 22,
  });

  const springY = useSpring(rotateY, {
    stiffness: 160,
    damping: 22,
  });

  const handlePointerMove = (event: PointerEvent<HTMLAnchorElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    if (!rect.width || !rect.height) return;

    const x = (event.clientX - rect.left) / rect.width;

    const y = (event.clientY - rect.top) / rect.height;

    rotateX.set(-(y - 0.5) * 18);
    rotateY.set((x - 0.5) * 18);
  };

  const resetRotation = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <Link
      to="/"
      aria-label="TokenWise home"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetRotation}
      style={{ perspective: 800 }}
      className="group relative flex shrink-0 items-center rounded-xl"
    >
      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : springX,
          rotateY: reduceMotion ? 0 : springY,
          transformStyle: "preserve-3d",
        }}
        className="relative"
      >
        {/* Ambient brand lighting */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-primary/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
        />

        {/* Official TokenWise logo */}

        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="TokenWise"
          width={180}
          height={60}
          decoding="async"
          className="relative h-auto w-[145px] object-contain sm:w-[165px] xl:w-[180px]"
        />
      </motion.div>
    </Link>
  );
};

/* ====================================================== */
/* DESKTOP NAVIGATION                                     */
/* ====================================================== */

const DesktopNavigation = () => {
  const reduceMotion = useReducedMotion();

  const { pathname } = useLocation();

  const [hoveredPath, setHoveredPath] = useState<string | null>(null);

  const isActivePath = (path: string) => {
    if (path === "/") {
      return pathname === "/";
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <nav
      aria-label="Main navigation"
      onMouseLeave={() => setHoveredPath(null)}
      className="relative hidden items-center gap-1 rounded-2xl border border-white/5 bg-black/20 p-1.5 lg:flex"
    >
      {navLinks.map(({ label, path, icon: Icon }) => {
        const isActive = isActivePath(path);

        const isHighlighted =
          hoveredPath === path || (hoveredPath === null && isActive);

        return (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            onMouseEnter={() => setHoveredPath(path)}
            className={`group relative isolate flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium transition-colors xl:px-5 ${
              isActive ? "text-primary" : "text-muted hover:text-foreground"
            }`}
          >
            {/* Sliding metallic indicator */}

            {isHighlighted && (
              <motion.span
                aria-hidden="true"
                layoutId={reduceMotion ? undefined : "navbar-active-dock"}
                transition={{
                  type: "spring",
                  stiffness: 380,
                  damping: 32,
                  duration: reduceMotion ? 0 : undefined,
                }}
                className="pointer-events-none absolute inset-0 -z-10 rounded-xl border border-white/10 bg-linear-to-b from-white/8 to-white/3 shadow-[inset_0_1px_0_#ffffff0D,0_4px_12px_#00000030]"
              />
            )}

            {/* Navigation icon */}

            <Icon
              size={16}
              strokeWidth={1.8}
              className={
                isActive
                  ? "text-primary"
                  : "text-muted transition-colors group-hover:text-primary"
              }
            />

            {/* Rolling text animation */}

            <span className="relative h-5 overflow-hidden">
              <span className="block transition-transform duration-300 group-hover:-translate-y-full motion-reduce:transform-none">
                {label}
              </span>

              <span
                aria-hidden="true"
                className="absolute top-full left-0 block text-primary transition-transform duration-300 group-hover:-translate-y-full motion-reduce:hidden"
              >
                {label}
              </span>
            </span>

            {/* Active navigation light */}

            {isActive && (
              <span
                aria-hidden="true"
                className="absolute inset-x-5 -bottom-px h-px bg-linear-to-r from-transparent via-primary to-transparent shadow-[0_0_10px_#C2F527]"
              />
            )}
          </NavLink>
        );
      })}
    </nav>
  );
};

/* ====================================================== */
/* MAGNETIC OPTIMIZE BUTTON                               */
/* ====================================================== */

interface OptimizeButtonProps {
  mobile?: boolean;
  onClick?: () => void;
}

const OptimizeButton = ({ mobile = false, onClick }: OptimizeButtonProps) => {
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, {
    stiffness: 200,
    damping: 22,
  });

  const springY = useSpring(y, {
    stiffness: 200,
    damping: 22,
  });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || mobile || event.pointerType !== "mouse") {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    x.set((event.clientX - rect.left - rect.width / 2) * 0.08);

    y.set((event.clientY - rect.top - rect.height / 2) * 0.12);
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={mobile ? "w-full" : "shrink-0"}
    >
      <motion.div
        style={{
          x: reduceMotion ? 0 : springX,
          y: reduceMotion ? 0 : springY,
        }}
        whileTap={reduceMotion ? undefined : { scale: 0.97 }}
        className="relative"
      >
        <Link
          to="/optimizer"
          onClick={onClick}
          className={`group relative isolate inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-xl border border-primary bg-linear-to-b from-[#D5FF63] to-primary px-5 text-sm font-bold text-[#09090B] shadow-[0_3px_0_#789B16,0_8px_25px_#C2F52720] transition-shadow duration-300 hover:shadow-[0_3px_0_#789B16,0_8px_35px_#C2F52740] ${
            mobile ? "w-full" : ""
          }`}
        >
          {/* Metallic button reflection */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-3 top-0 h-px bg-linear-to-r from-transparent via-white/90 to-transparent"
          />

          {/* Animated light sweep */}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 -translate-x-full skew-x-[-20deg] bg-linear-to-r from-transparent via-white/60 to-transparent transition-transform duration-700 group-hover:translate-x-full motion-reduce:hidden"
          />

          <Zap size={17} fill="currentColor" strokeWidth={1.8} />

          <span>Optimize Now</span>

          <ArrowUpRight
            size={17}
            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>
      </motion.div>
    </div>
  );
};

/* ====================================================== */
/* MOBILE NAVIGATION                                      */
/* ====================================================== */

interface MobileNavigationProps {
  isOpen: boolean;
  onClose: () => void;
}

const MobileNavigation = ({ isOpen, onClose }: MobileNavigationProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          id="mobile-navigation"
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: -12,
                  scale: 0.98,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: reduceMotion ? 0 : -8,
            scale: reduceMotion ? 1 : 0.98,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            ease,
          }}
          className="absolute inset-x-0 top-[calc(100%+10px)] isolate overflow-hidden rounded-[24px] border border-white/10 bg-[#101013] p-4 shadow-[0_25px_80px_#00000080] lg:hidden"
        >
          {/* Decorative ambient lighting */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-20 size-52 rounded-full bg-primary/10 blur-[70px]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent"
          />

          {/* Menu header */}

          <div className="relative mb-4 flex items-center justify-between px-2 pt-2">
            <div className="flex items-center gap-2">
              <Command size={15} className="text-primary" />

              <span className="font-mono text-[10px] tracking-[0.18em] text-muted uppercase">
                Navigation
              </span>
            </div>

            <span className="rounded-md border border-primary/15 bg-primary/5 px-2 py-1 font-mono text-[9px] text-primary">
              TOKENWISE
            </span>
          </div>

          {/* Mobile navigation links */}

          <nav aria-label="Mobile navigation" className="relative space-y-2">
            {navLinks.map(({ label, path, icon: Icon }, index) => (
              <motion.div
                key={path}
                initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                animate={{
                  opacity: 1,
                  x: 0,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.25,
                  delay: reduceMotion ? 0 : index * 0.05,
                }}
              >
                <NavLink
                  to={path}
                  end={path === "/"}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `group flex min-h-14 items-center justify-between gap-3 rounded-xl border p-3 transition-colors ${
                      isActive
                        ? "border-primary/25 bg-primary/5 text-primary"
                        : "border-white/5 bg-white/3 text-foreground hover:border-primary/15"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex size-10 items-center justify-center rounded-lg border ${
                            isActive
                              ? "border-primary/20 bg-primary/10 text-primary"
                              : "border-border bg-background text-muted"
                          }`}
                        >
                          <Icon size={18} strokeWidth={1.7} />
                        </div>

                        <span className="text-sm font-medium">{label}</span>
                      </div>

                      <ChevronRight
                        size={17}
                        className={isActive ? "text-primary" : "text-muted"}
                      />
                    </>
                  )}
                </NavLink>
              </motion.div>
            ))}
          </nav>

          {/* Mobile primary action */}

          <div className="relative mt-5 border-t border-white/8 pt-5">
            <OptimizeButton mobile onClick={onClose} />
          </div>

          {/* Mobile trust information */}

          <div className="relative mt-5 flex items-center justify-center gap-2 pb-1">
            <ShieldCheck size={14} className="text-primary" />

            <span className="text-[11px] text-muted">
              Free optimization. No account required.
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/* ====================================================== */
/* MAIN NAVBAR                                            */
/* ====================================================== */

const Navbar = () => {
  const reduceMotion = useReducedMotion();

  const location = useLocation();

  const navbarRef = useRef<HTMLElement>(null);

  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const [isScrolled, setIsScrolled] = useState(
    () => typeof window !== "undefined" && window.scrollY > 24,
  );

  const [menuLocation, setMenuLocation] = useState<string | null>(null);

  const isMenuOpen = menuLocation === location.key;

  const closeMenu = () => {
    setMenuLocation(null);
  };

  const { scrollYProgress } = useScroll();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
  });

  /* Cursor-responsive lighting */

  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const spotlight = useMotionTemplate`
    radial-gradient(
      260px circle at ${mouseX}px ${mouseY}px,
      #C2F52712,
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

  /* Scroll-responsive navigation */

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* Close mobile menu on route changes */

  useEffect(() => {
    return () => {
      setMenuLocation(null);
    };
  }, [location.key]);

  /* Mobile menu interactions */

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuLocation(null);
        menuButtonRef.current?.focus();
      }
    };

    const handleOutsideClick = (event: globalThis.PointerEvent) => {
      if (
        event.target instanceof Node &&
        !navbarRef.current?.contains(event.target)
      ) {
        setMenuLocation(null);
      }
    };

    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    const handleResize = () => {
      if (desktopQuery.matches) {
        setMenuLocation(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    document.addEventListener("pointerdown", handleOutsideClick);

    desktopQuery.addEventListener("change", handleResize);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);

      document.removeEventListener("pointerdown", handleOutsideClick);

      desktopQuery.removeEventListener("change", handleResize);
    };
  }, [isMenuOpen]);

  return (
    <header
      ref={navbarRef}
      className="sticky top-0 z-50 w-full px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: -20 }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
          ease,
        }}
        className={`relative mx-auto transition-[max-width] duration-500 motion-reduce:transition-none ${
          isScrolled ? "max-w-6xl" : "max-w-7xl"
        }`}
      >
        {/* Outer metallic frame */}

        <div
          onPointerMove={handlePointerMove}
          onPointerLeave={() => {
            mouseX.set(-500);
            mouseY.set(-500);
          }}
          className={`relative isolate rounded-[22px] border p-1 transition-all duration-500 motion-reduce:transition-none ${
            isScrolled
              ? "border-white/12 bg-[#17171A]/95 shadow-[0_12px_50px_#00000060]"
              : "border-white/10 bg-[#17171A]/80 shadow-[0_8px_35px_#00000030]"
          }`}
        >
          {/* Outer metallic reflection */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-12 top-0 h-px bg-linear-to-r from-transparent via-white/25 to-transparent"
          />

          {/* Interactive spotlight */}

          <motion.div
            aria-hidden="true"
            style={{ background: spotlight }}
            className="pointer-events-none absolute inset-0 -z-10 rounded-[22px]"
          />

          {/* Inner navigation surface */}

          <div
            className={`relative flex items-center justify-between gap-3 rounded-[18px] border border-white/5 bg-[#09090B]/90 px-3 backdrop-blur-xl transition-[padding] duration-500 motion-reduce:transition-none sm:px-5 xl:px-6 ${
              isScrolled ? "py-2" : "py-3"
            }`}
          >
            {/* Left — Brand */}

            <div className="flex min-w-0 items-center gap-4">
              <BrandLogo />

              <div
                aria-hidden="true"
                className="hidden h-8 w-px bg-linear-to-b from-transparent via-white/15 to-transparent xl:block"
              />
            </div>

            {/* Center — Desktop Navigation */}

            <DesktopNavigation />

            {/* Right — Desktop Actions */}

            <div className="hidden shrink-0 items-center gap-4 lg:flex">
              {/* Free optimization indicator */}

              <div className="hidden items-center gap-2 2xl:flex">
                <span className="relative flex size-2">
                  <span className="absolute inset-0 rounded-full bg-primary/50 blur-[4px]" />

                  <span className="relative size-2 rounded-full bg-primary" />
                </span>

                <span className="font-mono text-[10px] text-muted">
                  FREE TOOL
                </span>
              </div>

              <OptimizeButton />
            </div>

            {/* Right — Mobile Actions */}

            <div className="flex shrink-0 items-center gap-2 lg:hidden">
              <Link
                to="/optimizer"
                aria-label="Open cost optimizer"
                onClick={closeMenu}
                className="group hidden min-h-11 items-center justify-center gap-2 rounded-xl bg-primary px-3.5 text-xs font-bold text-background sm:inline-flex"
              >
                <Zap size={15} fill="currentColor" />
                Optimize
                <ArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
                />
              </Link>

              {/* Animated menu button */}

              <motion.button
                ref={menuButtonRef}
                type="button"
                aria-label={
                  isMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
                aria-expanded={isMenuOpen}
                aria-controls={isMenuOpen ? "mobile-navigation" : undefined}
                onClick={() =>
                  setMenuLocation(isMenuOpen ? null : location.key)
                }
                whileTap={reduceMotion ? undefined : { scale: 0.94 }}
                className={`relative flex size-11 items-center justify-center overflow-hidden rounded-xl border transition-colors ${
                  isMenuOpen
                    ? "border-primary/30 bg-primary/10 text-primary"
                    : "border-white/10 bg-white/5 text-foreground hover:text-primary"
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={isMenuOpen ? "close" : "menu"}
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            rotate: -45,
                            scale: 0.7,
                          }
                    }
                    animate={{
                      opacity: 1,
                      rotate: 0,
                      scale: 1,
                    }}
                    exit={{
                      opacity: 0,
                      rotate: reduceMotion ? 0 : 45,
                      scale: reduceMotion ? 1 : 0.7,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.15,
                    }}
                  >
                    {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

          {/* Bottom reading progress track */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-px overflow-hidden rounded-full bg-white/5"
          >
            <motion.div
              style={{
                scaleX: reduceMotion ? scrollYProgress : smoothProgress,
                transformOrigin: "left",
              }}
              className="h-full w-full bg-linear-to-r from-[#526615] via-primary to-[#E5FF96] shadow-[0_0_10px_#C2F527]"
            />
          </div>
        </div>

        {/* Mobile navigation drawer */}

        <MobileNavigation isOpen={isMenuOpen} onClose={closeMenu} />
      </motion.div>
    </header>
  );
};

export default Navbar;
