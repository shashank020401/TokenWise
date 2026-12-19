import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ArrowDown,
  AlertCircle,
  RefreshCw,
  Sparkles,
} from "lucide-react";

/* ====================================================== */
/* COMPONENTS                                             */
/* ====================================================== */

import TokiAvatar from "./TokiAvatar";
import TokiHeader from "./TokiHeader";
import TokiMessage from "./TokiMessage";
import TokiTyping from "./TokiTyping";
import TokiSuggestions from "./TokiSuggestions";
import TokiInput from "./TokiInput";

/* ====================================================== */
/* TYPES AND CONSTANTS                                    */
/* ====================================================== */

import type {
  TokiMessage as TokiMessageType,
  TokiMode,
  TokiStatus,
} from "../../types/toki";

import {
  TOKI_DEMO_NOTICE,
} from "../../data/tokiSuggestions";

interface TokiWindowProps {
  isOpen: boolean;
  messages: TokiMessageType[];
  status: TokiStatus;
  mode?: TokiMode;
  error?: string | null;
  panelId?: string;
  onClose: () => void;
  onReset: () => void;
  onSend: (message: string) => void;
  onRetry?: () => void;
}

const ease = [0.22, 1, 0.36, 1] as const;

/* ====================================================== */
/* WELCOME EXPERIENCE                                     */
/* ====================================================== */

const WelcomeExperience = () => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { opacity: 0, y: 15 }
      }
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduceMotion ? 0 : 0.45,
        ease,
      }}
      className="relative isolate overflow-hidden pb-4 text-center"
    >
      {/* Ambient background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute left-1/2
          top-8 -z-10 size-48 -translate-x-1/2
          rounded-full bg-primary/10 blur-[70px]
        "
      />

      {/* Technical grid */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          -z-10 opacity-30
          bg-[linear-gradient(#ffffff08_1px,transparent_1px),linear-gradient(90deg,#ffffff08_1px,transparent_1px)]
          [background-size:24px_24px]
          [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]
        "
      />

      {/* 3D mascot */}

      <div className="toki-stage relative mx-auto flex h-40 w-44 items-center justify-center">
        <div className="toki-orbits" aria-hidden="true">
          <i /><i /><i />
        </div>
        <motion.div
          aria-hidden="true"
          animate={
            reduceMotion
              ? undefined
              : { rotate: 360 }
          }
          transition={{
            duration: 24,
            repeat: Infinity,
            ease: "linear",
          }}
          className="
            absolute inset-3 rounded-full
            border border-dashed border-primary/20
          "
        >
          <span
            className="
              absolute left-1/2 top-0 size-2
              -translate-x-1/2 -translate-y-1/2
              rounded-full bg-primary
              shadow-[0_0_14px_#FFF]
            "
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="
            absolute inset-6 rounded-full
            border border-primary/10
          "
        />

        <TokiAvatar
          size={128}
          mood="happy"
          animated
          interactive
        />

        {/* Platform shadow */}

        <div
          aria-hidden="true"
          className="
            absolute bottom-1 left-1/2 -z-10
            h-4 w-24 -translate-x-1/2
            rounded-[100%] bg-primary/20 blur-lg
          "
        />
      </div>

      {/* Identity badge */}

      <div
        className="
          mx-auto mt-1 inline-flex items-center
          gap-2 rounded-full border border-primary/20
          bg-primary/5 px-3 py-1.5
        "
      >
        <Sparkles
          size={11}
          className="text-primary"
          aria-hidden="true"
        />

        <span className="font-mono text-[9px] tracking-widest text-primary">
          YOUR TOKENWISE BUDDY
        </span>
      </div>

      <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground">
        Meet{" "}
        <span className="text-primary">
          Toki.
        </span>
      </h2>

      <p className="mx-auto mt-2 max-w-[260px] text-xs leading-relaxed text-muted">
        Ask me about model prices, token usage, or ways to cut your AI costs.
      </p>

      {/* Capability labels */}

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {[
          "Cost optimization",
          "Model guidance",
          "Token efficiency",
        ].map((label) => (
          <span
            key={label}
            className="
              rounded-lg border border-border
              bg-surface/60 px-2 py-1.5
              text-[9px] text-muted
            "
          >
            {label}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

/* ====================================================== */
/* ERROR MESSAGE                                          */
/* ====================================================== */

interface ErrorMessageProps {
  error: string;
  onRetry?: () => void;
}

const ErrorMessage = ({
  error,
  onRetry,
}: ErrorMessageProps) => {
  return (
    <div
      role="alert"
      className="
        rounded-2xl border border-white/20
        bg-white/5 p-4
      "
    >
      <div className="flex items-start gap-3">
        <div
          className="
            flex size-8 shrink-0 items-center
            justify-center rounded-xl
            bg-white/10 text-white
          "
        >
          <AlertCircle
            size={17}
            aria-hidden="true"
          />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold text-white">
            Unable to prepare a response
          </p>

          <p className="mt-1 break-words text-[11px] leading-relaxed text-muted">
            {error}
          </p>

          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="
                mt-3 inline-flex items-center gap-2
                rounded-lg border border-white/20
                px-3 py-2 text-[11px] text-white
                transition-colors hover:bg-white/10
                focus-visible:outline-2
                focus-visible:outline-primary
              "
            >
              <RefreshCw
                size={12}
                aria-hidden="true"
              />

              Try again
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ====================================================== */
/* MAIN TOKI WINDOW                                       */
/* ====================================================== */

const TokiWindow = ({
  isOpen,
  messages,
  status,
  mode = "demo",
  error = null,
  panelId = "toki-chat-window",
  onClose,
  onReset,
  onSend,
  onRetry,
}: TokiWindowProps) => {
  const reduceMotion = useReducedMotion();

  const panelRef =
    useRef<HTMLDivElement>(null);

  const scrollRef =
    useRef<HTMLDivElement>(null);

  const stickToBottomRef = useRef(true);

  const [showScrollButton, setShowScrollButton] =
    useState(false);

  const isSending = status === "sending";

  const hasUserMessages = messages.some(
    (message) => message.role === "user"
  );

  /* ==================================================== */
  /* SCROLL MANAGEMENT                                    */
  /* ==================================================== */

  const scrollToBottom = (
    behavior: ScrollBehavior = "smooth"
  ) => {
    const container = scrollRef.current;

    if (!container) return;

    container.scrollTo({
      top: container.scrollHeight,
      behavior: reduceMotion ? "auto" : behavior,
    });

    stickToBottomRef.current = true;
    setShowScrollButton(false);
  };

  const handleScroll = () => {
    const container = scrollRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    const nearBottom = distanceFromBottom < 80;

    stickToBottomRef.current = nearBottom;

    setShowScrollButton(!nearBottom);
  };

  useEffect(() => {
    if (!isOpen) return;

    const frame = requestAnimationFrame(() => {
      if (stickToBottomRef.current) {
        const container = scrollRef.current;

        if (container) {
          const latest = container.querySelector('[role="log"]')?.lastElementChild;
          // Keep the beginning of a long reply visible.
          if (latest && !isSending && latest.clientHeight > container.clientHeight) {
            container.scrollTop += latest.getBoundingClientRect().top -
              container.getBoundingClientRect().top - 12;
          } else {
            container.scrollTop = container.scrollHeight;
          }
        }
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [messages, status, isOpen, isSending]);

  /* ==================================================== */
  /* FOCUS MANAGEMENT                                     */
  /* ==================================================== */

  useEffect(() => {
    if (!isOpen) return;

    const frame = requestAnimationFrame(() => {
      panelRef.current?.focus({
        preventScroll: true,
      });

    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || hasUserMessages) return;
    const frame = requestAnimationFrame(() => {
      if (scrollRef.current) {
        scrollRef.current.scrollTop = 0;
        stickToBottomRef.current = false;
      }
    });

    return () => cancelAnimationFrame(frame);
  }, [isOpen, hasUserMessages]);

  /* ==================================================== */
  /* SEND MESSAGE                                         */
  /* ==================================================== */

  const handleSend = (message: string) => {
    if (isSending || !message.trim()) return;

    stickToBottomRef.current = true;
    setShowScrollButton(false);

    onSend(message.trim());
  };

  /* ==================================================== */
  /* RESET CONVERSATION                                   */
  /* ==================================================== */

  const handleReset = () => {
    stickToBottomRef.current = false;

    setShowScrollButton(false);

    onReset();

    scrollRef.current?.scrollTo({
      top: 0,
      behavior: "auto",
    });
  };

  /* ==================================================== */
  /* COMPONENT RENDER                                     */
  /* ==================================================== */

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="toki-window"
          ref={panelRef}
          id={panelId}
          role="dialog"
          aria-label="Toki — TokenWise AI Buddy"
          tabIndex={-1}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              onClose();
            }
          }}
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  scale: 0.92,
                  y: 24,
                  rotateX: -8,
                }
          }
          animate={{
            opacity: 1,
            scale: 1,
            y: 0,
            rotateX: 0,
          }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : {
                  opacity: 0,
                  scale: 0.95,
                  y: 16,
                  rotateX: -5,
                }
          }
          transition={{
            duration: reduceMotion ? 0 : 0.32,
            ease,
          }}
          style={{
            transformPerspective: 1200,
            transformOrigin: "bottom right",
          }}
          className="
            fixed inset-x-3 bottom-[calc(6rem+env(safe-area-inset-bottom))]
            z-[100] flex
            h-[min(740px,calc(100dvh-7.5rem-env(safe-area-inset-bottom)))]
            flex-col overflow-hidden
            rounded-[28px] border border-white/25
            bg-background text-foreground
            shadow-[0_30px_100px_#000000b0,0_0_50px_#ffffff0a,inset_0_1px_0_#ffffff40]
            outline-none
            sm:inset-x-auto sm:right-6
            sm:w-[420px]
          "
        >
          {/* Metallic outer frame */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute inset-0
              z-20 rounded-[28px]
              ring-1 ring-inset ring-white/5
            "
          />

          {/* Top neon highlight */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute
              inset-x-12 top-0 z-30 h-px
              bg-linear-to-r from-transparent
              via-primary/60 to-transparent
            "
          />

          {/* Chat header */}

          <div className="shrink-0">
            <TokiHeader
              mode={mode}
              status={status}
              onClose={onClose}
              onReset={handleReset}
            />
          </div>

          {/* Demo mode disclosure */}

          {mode === "demo" && (
            <div
              className="
                shrink-0 border-b border-primary/10
                bg-primary/[0.035] px-4 py-2
                text-center
              "
            >
              <span className="text-[10px] text-primary/80">
                {TOKI_DEMO_NOTICE}
              </span>
            </div>
          )}

          {/* Conversation area */}

          <div className="relative min-h-0 flex-1">
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="
                h-full overflow-y-auto
                overscroll-contain px-4 py-4
                [scrollbar-width:thin]
                [scrollbar-color:#FFF_transparent]
              "
            >
              {/* Welcome screen */}

              {!hasUserMessages && (
                <WelcomeExperience />
              )}

              {/* Conversation messages */}

              <div
                role="log"
                aria-label="Conversation with Toki"
                aria-live="polite"
                aria-relevant="additions"
                className="space-y-4"
              >
                {messages.map((message) => (
                  <TokiMessage
                    key={message.id}
                    message={message}
                  />
                ))}
              </div>

              {/* Quick prompts */}

              {!hasUserMessages && !isSending && (
                <div className="mt-6">
                  <TokiSuggestions
                    onSelect={handleSend}
                    disabled={isSending}
                  />
                </div>
              )}

              {/* Typing animation */}

              {isSending && (
                <div className="mt-4">
                  <TokiTyping mode={mode} />
                </div>
              )}

              {/* Request error */}

              {status === "error" && error && (
                <div className="mt-4">
                  <ErrorMessage
                    error={error}
                    onRetry={onRetry}
                  />
                </div>
              )}
            </div>

            {/* Scroll-to-bottom button */}

            <AnimatePresence>
              {hasUserMessages && showScrollButton && (
                <motion.button
                  type="button"
                  aria-label="Scroll to latest message"
                  onClick={() => scrollToBottom()}
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 8,
                          scale: 0.9,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.2,
                  }}
                  className="
                    absolute bottom-4 left-1/2
                    z-10 flex size-10
                    -translate-x-1/2 items-center
                    justify-center rounded-full
                    border border-primary/25
                    bg-surface text-primary
                    shadow-[0_6px_20px_#00000080]
                    transition-colors
                    hover:bg-primary hover:text-background
                    focus-visible:outline-2
                    focus-visible:outline-primary
                  "
                >
                  <ArrowDown
                    size={17}
                    aria-hidden="true"
                  />
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Message composer */}

          <TokiInput
            onSend={handleSend}
            isSending={isSending}
          />

        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TokiWindow;