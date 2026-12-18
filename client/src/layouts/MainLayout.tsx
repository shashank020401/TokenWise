import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

const MainLayout = () => {
  const { pathname, hash, key } = useLocation();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) {
      target.scrollIntoView({ behavior: "instant" });
      return;
    }
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, hash, key]);

  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-clip bg-background font-sans text-foreground">
      {/* Accessibility */}
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-100 -translate-y-24 rounded-lg bg-primary px-5 py-3 font-semibold text-background focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* Global Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        {/* Base Background */}
        <div className="absolute inset-0 bg-background" />

        {/* Grid Pattern */}
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: `
              linear-gradient(#ffffff08 1px, transparent 1px),
              linear-gradient(90deg, #ffffff08 1px, transparent 1px)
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

      {/* Navbar will be added here */}
      <Navbar />

      {/* Page Content */}
      <motion.main
        id="main-content"
        tabIndex={-1}
        key={pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative z-10 flex-1"
      >
        <Outlet />
      </motion.main>

      {/* Footer will be added here */}
      <Footer/>
    </div>
  );
};

export default MainLayout;
