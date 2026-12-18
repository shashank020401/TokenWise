import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Info } from "lucide-react";

export interface TooltipProps {
  content: string;
  label?: string;
  side?: "top" | "bottom";
  className?: string;
}

/**
 * Accessible help icon with pointer, keyboard and touch support.
 * Keep tooltip information non-essential; critical instructions belong inline.
 */
export function Tooltip({ content, label = "More information", side = "top", className = "" }: TooltipProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const visible = !dismissed && (hovered || focused || pinned);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      setPinned(false);
      setDismissed(true);
    }
  }

  return (
    <span
      className={`relative inline-flex shrink-0 items-center align-middle ${className}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") { setHovered(true); setDismissed(false); }
      }}
      onPointerLeave={() => setHovered(false)}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-describedby={id}
        onFocus={() => { setFocused(true); setDismissed(false); }}
        onBlur={() => { setFocused(false); setPinned(false); }}
        onKeyDown={onKeyDown}
        onClick={() => {
          if (pinned) { setPinned(false); setDismissed(true); }
          else { setPinned(true); setDismissed(false); trigger.current?.focus(); }
        }}
        className="inline-grid size-8 place-items-center rounded-full text-zinc-400 transition hover:bg-white/5 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-[#C2F527]"
      >
        <Info aria-hidden="true" size={16} />
      </button>
      <span
        id={id}
        role="tooltip"
        className={[
          "absolute left-1/2 z-50 w-max max-w-[min(15rem,80vw)] -translate-x-1/2 rounded-xl border border-white/15 bg-[#191c16] px-3 py-2 text-left text-xs leading-5 text-zinc-200 shadow-xl transition-opacity",
          side === "top" ? "bottom-full mb-2" : "top-full mt-2",
          visible ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
        ].join(" ")}
      >
        {content}
      </span>
    </span>
  );
}

export default Tooltip;
