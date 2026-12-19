import { forwardRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useSpring, useMotionTemplate, useTransform } from "motion/react";
import { X } from "lucide-react";
import TokiAvatar from "./TokiAvatar";


export interface TokiTriggerProps {
  isOpen: boolean;
  onToggle: () => void;
  panelId?: string;
  unreadCount?: number;
  className?: string;
}

/**
 * Fixed-position launcher for Toki — TokenWise AI Buddy.
 * The parent owns visibility and conversation state.
 */
const TokiTrigger = forwardRef<HTMLButtonElement, TokiTriggerProps>(
  function TokiTrigger(
    { isOpen, onToggle, panelId, unreadCount = 0, className = "" },
    ref,
  ) {
    const reducedMotion = useReducedMotion();

    const spring = { stiffness: 230, damping: 19 };
    const pitch = useSpring(0, spring);
    const yaw = useSpring(0, spring);

    const [engaged, setEngaged] = useState(false);
    const lightX = useTransform(yaw, [-10, 10], [0, 100]);
    const lightY = useTransform(pitch, [-8, 8], [100, 0]);
    const reflection = useMotionTemplate`radial-gradient(65px at ${lightX}% ${lightY}%, rgba(255,255,255,.28), transparent)`;

    function track(event: PointerEvent<HTMLButtonElement>) {
      if (reducedMotion || isOpen) return;
      const rect = event.currentTarget.getBoundingClientRect();
      pitch.set((0.5 - (event.clientY - rect.top) / rect.height) * 16);
      yaw.set(((event.clientX - rect.left) / rect.width - 0.5) * 20);
    }

    function settle() {
      pitch.set(0);
      yaw.set(0);
    }

    const showUnread = !isOpen && unreadCount > 0;

    return (
      <div
        className={`fixed right-4 z-[80] sm:right-6 ${className}`}
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      >
        <motion.button
          ref={ref}
          type="button"
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          aria-label={isOpen
            ? "Close Toki chat"
            : showUnread
              ? `Open Toki chat, ${unreadCount} unread messages`
              : "Open Toki chat"}
          style={{
            transformPerspective: 600,
            rotateX: reducedMotion || isOpen ? 0 : pitch,
            rotateY: reducedMotion || isOpen ? 0 : yaw,
            transformStyle: "preserve-3d",
          }}
          onHoverStart={() => setEngaged(true)}
          onHoverEnd={() => setEngaged(false)}
          onFocus={(event) => setEngaged(event.currentTarget.matches(":focus-visible"))}
          onBlur={() => setEngaged(false)}
          onPointerMove={track}
          onPointerDown={track}
          onPointerLeave={settle}
          onPointerCancel={settle}
          onPointerUp={settle}
          onClick={() => { settle(); setEngaged(false); onToggle(); }}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.9, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          whileHover={reducedMotion ? undefined : { y: -3, scale: 1.025 }}
          whileTap={reducedMotion ? undefined : { scale: 0.96 }}
          transition={{ type: "spring", stiffness: 280, damping: 25 }}
          className="toki-launcher group relative flex flex-col items-center justify-center text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {!isOpen && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit]"
              style={{ background: reflection }}
              animate={{ opacity: engaged && !reducedMotion ? 1 : 0 }}
            />
          )}

          <AnimatePresence initial={false} mode="wait">
            {isOpen ? (
              <motion.span
                key="close"
                initial={reducedMotion ? false : { opacity: 0, rotate: -45, scale: 0.7 }}
                animate={{ opacity: 1, rotate: 0, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, rotate: 45, scale: 0.7 }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
                className="grid size-11 place-items-center text-white"
              >
                <X size={23} aria-hidden="true" />
              </motion.span>
            ) : (
              <motion.span
                key="avatar"
                initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reducedMotion ? undefined : { opacity: 0, scale: 0.85 }}
                transition={{ duration: reducedMotion ? 0 : 0.18 }}
                className="toki-mark"
              >
                <TokiAvatar size={56} mood="idle" />
                <span className="toki-name font-display">Toki</span>
              </motion.span>
            )}
          </AnimatePresence>



          {showUnread && (
            <span
              aria-hidden="true"
              className="absolute -right-1 -top-1 grid min-h-5 min-w-5 place-items-center rounded-full border-2 border-black bg-white px-1 font-mono text-[10px] font-bold text-black"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </motion.button>
      </div>
    );
  },
);

export default TokiTrigger;
