import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  ArrowUp,
  Sparkles,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import {
  TOKI_INPUT_LIMIT,
  TOKI_INPUT_PLACEHOLDER,
} from "../../data/tokiSuggestions";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface TokiInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isSending?: boolean;
  className?: string;
}

/* ====================================================== */
/* ANIMATION CONFIGURATION                                */
/* ====================================================== */

const ease = [0.22, 1, 0.36, 1] as const;

/* ====================================================== */
/* SEND BUTTON                                            */
/* ====================================================== */

interface SendButtonProps {
  disabled: boolean;
  isSending: boolean;
}

const SendButton = ({
  disabled,
  isSending,
}: SendButtonProps) => {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="submit"
      disabled={disabled}
      aria-label={
        isSending ? "Preparing response" : "Send message"
      }
      whileHover={
        disabled || reduceMotion
          ? undefined
          : {
              y: -2,
              scale: 1.04,
            }
      }
      whileTap={
        disabled || reduceMotion
          ? undefined
          : {
              y: 2,
              scale: 0.94,
            }
      }
      transition={{
        duration: 0.2,
        ease,
      }}
      className="
        group relative isolate flex size-11
        shrink-0 items-center justify-center
        rounded-[14px] border border-primary/30
        bg-primary text-background
        shadow-[0_4px_0_#FFF,0_0_20px_#ffffff20]
        transition-colors duration-300
        hover:bg-primary/90
        focus-visible:outline-2
        focus-visible:outline-offset-4
        focus-visible:outline-primary
        disabled:cursor-not-allowed
        disabled:border-border
        disabled:bg-surface
        disabled:text-muted
        disabled:shadow-none
      "
    >
      {/* Metallic surface highlight */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-0
          -z-10 rounded-[14px]
          bg-linear-to-br from-white/25
          via-transparent to-black/10
        "
      />

      <AnimatePresence mode="wait" initial={false}>
        {isSending ? (
          <motion.span
            key="loading"
            initial={
              reduceMotion ? false : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <LoaderCircle
              size={20}
              strokeWidth={2}
              aria-hidden="true"
              className="motion-safe:animate-spin"
            />
          </motion.span>
        ) : (
          <motion.span
            key="send"
            initial={
              reduceMotion
                ? false
                : {
                    opacity: 0,
                    y: 4,
                  }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
            }}
            transition={{ duration: 0.15 }}
          >
            <ArrowUp
              size={22}
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
};

/* ====================================================== */
/* CHARACTER COUNTER                                      */
/* ====================================================== */

const CharacterCounter = ({
  count,
}: {
  count: number;
}) => {
  const percentage = Math.min(
    (count / TOKI_INPUT_LIMIT) * 100,
    100
  );

  const nearLimit =
    count >= TOKI_INPUT_LIMIT * 0.9;

  const atLimit = count >= TOKI_INPUT_LIMIT;

  const color = atLimit
    ? "text-white"
    : nearLimit
      ? "text-white"
      : "text-muted";

  return (
    <div className="flex shrink-0 items-center gap-2">
      {/* Circular progress indicator */}

      <svg
        width="17"
        height="17"
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="shrink-0 -rotate-90"
      >
        <circle
          cx="10"
          cy="10"
          r="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-border"
        />

        <circle
          cx="10"
          cy="10"
          r="7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={2 * Math.PI * 7}
          strokeDashoffset={
            2 * Math.PI * 7 *
            (1 - percentage / 100)
          }
          className={
            atLimit
              ? "text-white"
              : nearLimit
                ? "text-white"
                : "text-primary"
          }
        />
      </svg>

      <span
        className={`font-mono text-[9px] tabular-nums ${color}`}
      >
        {count}/{TOKI_INPUT_LIMIT}
      </span>
    </div>
  );
};

/* ====================================================== */
/* MAIN INPUT COMPONENT                                   */
/* ====================================================== */

const TokiInput = ({
  onSend,
  disabled = false,
  isSending = false,
  className = "",
}: TokiInputProps) => {
  const reduceMotion = useReducedMotion();

  const textareaRef =
    useRef<HTMLTextAreaElement>(null);

  const [message, setMessage] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const isDisabled = disabled || isSending;

  const canSend =
    message.trim().length > 0 &&
    message.length <= TOKI_INPUT_LIMIT &&
    !isDisabled;

  /* ==================================================== */
  /* AUTO RESIZE TEXTAREA                                 */
  /* ==================================================== */

  useEffect(() => {
    const textarea = textareaRef.current;

    if (!textarea) return;

    textarea.style.height = "auto";

    textarea.style.height = `${Math.min(
      Math.max(textarea.scrollHeight, 48),
      132
    )}px`;
  }, [message]);

  /* ==================================================== */
  /* SEND MESSAGE                                         */
  /* ==================================================== */

  const sendMessage = () => {
    if (!canSend) return;

    const trimmedMessage = message.trim();

    if (!trimmedMessage) return;

    onSend(trimmedMessage);

    setMessage("");
  };

  const handleSubmit = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    sendMessage();
  };

  /* ==================================================== */
  /* KEYBOARD CONTROLS                                    */
  /* ==================================================== */

  const handleKeyDown = (
    event: KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (event.nativeEvent.isComposing) return;

    if (
      event.key === "Enter" &&
      !event.shiftKey
    ) {
      event.preventDefault();

      if (!event.repeat) {
        sendMessage();
      }
    }
  };

  /* ==================================================== */
  /* COMPONENT RENDER                                     */
  /* ==================================================== */

  return (
    <div
      className={`
        relative shrink-0 border-t border-border
        bg-background/95 px-4 py-2
        backdrop-blur-xl ${className}
      `}
    >
      {/* Top accent line */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute inset-x-10
          top-0 h-px bg-linear-to-r
          from-transparent via-primary/25
          to-transparent
        "
      />

      {/* Composer header */}

      <div className="mb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles
            size={13}
            className="text-primary"
            aria-hidden="true"
          />

          <span className="text-[11px] font-medium text-foreground">
            Ask anything about AI costs
          </span>
        </div>

        <CharacterCounter count={message.length} />
      </div>

      {/* Message composer */}

      <form onSubmit={handleSubmit}>
        <motion.div
          initial={false}
          animate={{
            borderColor: isFocused
              ? "rgba(255,255,255,0.35)"
              : "rgba(255,255,255,0.08)",

            boxShadow: isFocused
              ? "0 0 24px rgba(255,255,255,0.07)"
              : "0 0 0 rgba(255,255,255,0)",
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.25,
            ease,
          }}
          className="
            relative isolate overflow-hidden
            rounded-[20px] border bg-linear-to-br
            from-surface to-background
          "
        >
          {/* Focus glow */}

          <div
            aria-hidden="true"
            className={`
              pointer-events-none absolute
              -top-20 -right-16 -z-10 size-40
              rounded-full bg-primary/10
              blur-[60px] transition-opacity
              duration-300
              ${isFocused ? "opacity-100" : "opacity-0"}
            `}
          />

          <div className="flex items-end gap-3 p-2">
            {/* Input field */}

            <label
              htmlFor="toki-message-input"
              className="sr-only"
            >
              Message Toki
            </label>

            <textarea
              ref={textareaRef}
              id="toki-message-input"
              value={message}
              rows={1}
              maxLength={TOKI_INPUT_LIMIT}
              disabled={isDisabled}
              placeholder={TOKI_INPUT_PLACEHOLDER}
              aria-describedby="toki-input-help"
              onChange={(event) =>
                setMessage(event.target.value)
              }
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={handleKeyDown}
              className="
                min-h-12 max-h-[132px] min-w-0
                flex-1 resize-none overflow-y-auto
                bg-transparent px-1 py-3
                text-base leading-relaxed
                text-foreground outline-none
                placeholder:text-muted/70
                disabled:cursor-not-allowed
                disabled:opacity-50 sm:text-sm
                [scrollbar-width:thin]
              "
            />

            <SendButton
              disabled={!canSend}
              isSending={isSending}
            />
          </div>

          {/* Composer bottom bar */}

          <div
            className="
              hidden sm:flex flex-wrap items-center
              justify-between gap-2 border-t
              border-border/60 bg-background/30
              px-4 py-2.5
            "
          >
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={`
                  size-1.5 rounded-full
                  ${
                    isDisabled
                      ? "bg-muted"
                      : "bg-primary shadow-[0_0_8px_#FFF]"
                  }
                `}
              />

              <span className="font-mono text-[9px] text-muted">
                {isSending
                  ? "PREPARING RESPONSE"
                  : disabled
                    ? "INPUT UNAVAILABLE"
                    : "READY FOR INPUT"}
              </span>
            </div>

            <div
              id="toki-input-help"
              className="
                hidden items-center gap-1.5
                text-[9px] text-muted sm:flex
              "
            >
              <kbd className="rounded border border-border px-1.5 py-0.5">
                Enter
              </kbd>

              <span>to send</span>

              <span aria-hidden="true">·</span>

              <kbd className="rounded border border-border px-1.5 py-0.5">
                Shift + Enter
              </kbd>

              <span>new line</span>
            </div>
          </div>
        </motion.div>
      </form>

      {/* Character limit notification */}

      {message.length >= TOKI_INPUT_LIMIT && (
        <p
          role="status"
          className="mt-2 text-[10px] text-white"
        >
          Character limit reached.
        </p>
      )}

      {/* Privacy notice */}

      <div className="mt-2 flex items-start justify-center gap-1.5">
        <ShieldCheck
          size={12}
          aria-hidden="true"
          className="mt-0.5 shrink-0 text-primary/70"
        />

        <p className="max-w-[280px] text-center text-[10px] leading-relaxed text-muted">
          Verify prices. Never share API keys or private data.
        </p>
      </div>


    </div>
  );
};

export default TokiInput;