import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, UserRound } from "lucide-react";
import type { TokiMessage as TokiMessageData } from "../../types/toki";
import TokiAvatar from "./TokiAvatar";

export interface TokiMessageProps {
  message: TokiMessageData;
  showTimestamp?: boolean;
  allowCopy?: boolean;
}

function formatTime(value: string): string | null {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function TokiMessage({
  message,
  showTimestamp = true,
  allowCopy = true,
}: TokiMessageProps) {
  const reducedMotion = useReducedMotion();
  const isUser = message.role === "user";
  const time = formatTime(message.createdAt);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");

  useEffect(() => {
    if (copyState === "idle") return;
    const timer = window.setTimeout(() => setCopyState("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
  }

  return (
    <motion.article
      initial={reducedMotion ? false : { opacity: 0, y: 7 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reducedMotion ? 0 : 0.22, ease: "easeOut" }}
      aria-label={isUser ? "Your message" : "Toki's response"}
      className={`flex min-w-0 items-start gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
    >
      {/* Sender identity */}
      <div
        aria-hidden="true"
        className={`grid size-9 shrink-0 place-items-center rounded-xl border ${isUser ? "border-white/10 bg-white/[0.045] text-white" : "border-white/20 bg-black"}`}
      >
        {isUser ? (
          <UserRound size={17} />
        ) : (
          <TokiAvatar size={34} animated={false} />
        )}
      </div>

      <div className={`min-w-0 max-w-[calc(100%-46px)] flex-1 ${isUser ? "flex flex-col items-end" : ""}`}>
        <div className={`mb-1.5 flex items-center gap-2 text-xs ${isUser ? "justify-end" : ""}`}>
          <span className={`font-medium ${isUser ? "text-white" : "text-white"}`}>
            {isUser ? "You" : "Toki"}
          </span>
          {showTimestamp && time && (
            <time
              dateTime={message.createdAt}
              className="font-mono text-[10px] text-white"
            >
              {time}
            </time>
          )}
        </div>

        {/* Render chat content as text. No raw HTML is inserted. */}
        <div
          className={[
            "relative max-w-full overflow-hidden px-3.5 py-3 text-sm leading-6",
            isUser
              ? "w-fit rounded-2xl rounded-tr-md border border-white bg-white text-black"
              : "w-fit rounded-2xl rounded-tl-md border border-white/10 bg-black text-white",
          ].join(" ")}
        >
          <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {message.content}
          </p>
        </div>

        {!isUser && allowCopy && (
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => { void copyMessage(); }}
              aria-label={copyState === "copied" ? "Response copied" : "Copy Toki response"}
              className="inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] text-white transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {copyState === "copied"
                ? <Check size={13} aria-hidden="true" className="text-white" />
                : <Copy size={13} aria-hidden="true" />}
              {copyState === "copied" ? "Copied" : "Copy"}
            </button>
            <span role="status" className="text-[11px] text-white">
              {copyState === "copied"
                ? "Copied to clipboard"
                : copyState === "error"
                  ? "Select the text to copy it manually."
                  : ""}
            </span>
          </div>
        )}
      </div>
    </motion.article>
  );
}
