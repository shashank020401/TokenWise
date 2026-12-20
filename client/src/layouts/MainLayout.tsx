import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
} from "motion/react";
import type { PointerEvent } from "react";

/* ====================================================== */
/* COMMON COMPONENTS                                      */
/* ====================================================== */

import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

/* ====================================================== */
/* TOKI — TOKENWISE AI BUDDY                               */
/* ====================================================== */

import { Toki } from "../components/chatbot";

/* ====================================================== */
/* MAIN LAYOUT                                            */
/* ====================================================== */

const MainLayout = () => {
  const { pathname, hash, key } = useLocation();

  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(-600);
  const pointerY = useMotionValue(-600);
  const pointerGlow = useMotionTemplate`
    radial-gradient(420px circle at ${pointerX}px ${pointerY}px, #C2F5270A, transparent 75%)
  `;

  const trackPointer = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    pointerX.set(event.clientX);
    pointerY.set(event.clientY);
  };

  /* ==================================================== */
  /* SCROLL MANAGEMENT                                    */
  /* ==================================================== */

  useEffect(() => {
    const target =
      hash && document.getElementById(hash.slice(1));

    if (target) {
      target.scrollIntoView({
        behavior: "instant",
      });

      return;
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, hash, key]);

  /* ==================================================== */
  /* LAYOUT RENDER                                        */
  /* ==================================================== */

  return (
    <div
      onPointerMove={trackPointer}
      className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-background font-sans text-foreground"
    >

      {/* ============================================== */}
      {/* ACCESSIBILITY                                  */}
      {/* ============================================== */}

      <a
        href="#main-content"
        className="fixed top-4 left-4 z-100 -translate-y-24 rounded-lg bg-primary px-5 py-3 font-semibold text-background focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* ============================================== */}
      {/* GLOBAL BACKGROUND                              */}
      {/* ============================================== */}

      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        {/* Base Background */}

        <div className="absolute inset-0 bg-background" />

        {/* Cursor-responsive ambient glow */}

        <motion.div
          aria-hidden="true"
          style={{ background: pointerGlow }}
          className="absolute inset-0"
        />

        {/* Grid Pattern */}

        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `
              linear-gradient(
                #ffffff08 1px,
                transparent 1px
              ),
              linear-gradient(
                90deg,
                #ffffff08 1px,
                transparent 1px
              )
            `,
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse at top, black, transparent 75%)",
          }}
        />

        {/* Primary Ambient Glow */}

        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse at 50% 0%,
                #C2F5270D,
                transparent 50%
              )
            `,
          }}
        />

        {/* Secondary Ambient Glow */}

        <div
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(
                ellipse at 100% 50%,
                #C2F52706,
                transparent 40%
              )
            `,
          }}
        />

        {/* Bottom Fade */}

        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-background" />
      </div>

      {/* ============================================== */}
      {/* NAVIGATION                                     */}
      {/* ============================================== */}

      <Navbar />

      {/* ============================================== */}
      {/* ANIMATED PAGE CONTENT                          */}
      {/* ============================================== */}

      <motion.main
        id="main-content"
        tabIndex={-1}
        key={pathname}
        initial={
          reduceMotion
            ? false
            : {
                opacity: 0,
                y: 8,
              }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-10 flex-1"
      >
        <Outlet />
      </motion.main>

      {/* ============================================== */}
      {/* FOOTER                                         */}
      {/* ============================================== */}

      <Footer />

      {/* ============================================== */}
      {/* TOKI — TOKENWISE AI BUDDY                       */}
      {/* ============================================== */}

      <Toki
        enabled={true}
        defaultOpen={false}
      />

    </div>
  );
};

export default MainLayout;
