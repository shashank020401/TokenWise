import "./toki.css";
import {
  useState,
  useRef,
  useEffect,
  useCallback,
} from "react";

import { createPortal } from "react-dom";

/* ====================================================== */
/* COMPONENTS                                             */
/* ====================================================== */

import TokiTrigger from "./TokiTrigger";
import TokiWindow from "./TokiWindow";

/* ====================================================== */
/* HOOKS                                                  */
/* ====================================================== */

import useToki from "../../hooks/useToki";

/* ====================================================== */
/* TYPES                                                  */
/* ====================================================== */

interface TokiProps {
  defaultOpen?: boolean;
  enabled?: boolean;
}

/* ====================================================== */
/* CONFIGURATION                                          */
/* ====================================================== */

const TOKI_PANEL_ID = "toki-chat-window";

/* ====================================================== */
/* MAIN TOKI COMPONENT                                    */
/* ====================================================== */

const TokiSession = ({
  defaultOpen = false,

}: TokiProps) => {
  /* ==================================================== */
  /* STATE                                                */
  /* ==================================================== */

  const [isOpen, setIsOpen] = useState(defaultOpen);

  const triggerContainerRef =
    useRef<HTMLDivElement>(null);

  const focusFrameRef =
    useRef<number | null>(null);

  /* ==================================================== */
  /* CHATBOT STATE                                        */
  /* ==================================================== */

  const toki = useToki();

  /* ==================================================== */
  /* COMPONENT LIFECYCLE                                  */
  /* ==================================================== */

  useEffect(() => {

    return () => {
      if (focusFrameRef.current !== null) {
        cancelAnimationFrame(
          focusFrameRef.current
        );
      }
    };
  }, []);

  /* ==================================================== */
  /* RESTORE LAUNCHER FOCUS                               */
  /* ==================================================== */

  const restoreTriggerFocus = useCallback(() => {
    if (focusFrameRef.current !== null) {
      cancelAnimationFrame(
        focusFrameRef.current
      );
    }

    focusFrameRef.current =
      requestAnimationFrame(() => {
        const trigger =
          triggerContainerRef.current
            ?.querySelector<HTMLButtonElement>(
              "button"
            );

        trigger?.focus({
          preventScroll: true,
        });

        focusFrameRef.current = null;
      });
  }, []);

  /* ==================================================== */
  /* OPEN CHATBOT                                         */
  /* ==================================================== */

  const handleOpen = useCallback(() => {

    if (focusFrameRef.current !== null) {
      cancelAnimationFrame(
        focusFrameRef.current
      );

      focusFrameRef.current = null;
    }

    setIsOpen(true);
  }, []);

  /* ==================================================== */
  /* CLOSE CHATBOT                                        */
  /* ==================================================== */

  const handleClose = useCallback(() => {
    setIsOpen(false);

    restoreTriggerFocus();
  }, [restoreTriggerFocus]);

  /* ==================================================== */
  /* TOGGLE CHATBOT                                       */
  /* ==================================================== */

  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose();
    } else {
      handleOpen();
    }
  }, [
    isOpen,
    handleClose,
    handleOpen,
  ]);

  /* ==================================================== */
  /* KEYBOARD ACCESSIBILITY                               */
  /* ==================================================== */

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !event.isComposing
      ) {
        event.preventDefault();

        handleClose();
      }
    };

    document.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [
    isOpen,

    handleClose,
  ]);

  /* ==================================================== */
  /* RENDER GUARD                                         */
  /* ==================================================== */

  if (typeof document === "undefined") {
    return null;
  }

  /* ==================================================== */
  /* COMPONENT RENDER                                     */
  /* ==================================================== */

  return createPortal(
    <div
      id="tokenwise-toki"
      data-mode={toki.mode}
      data-status={toki.status}
      data-open={isOpen}
      className="relative font-sans"
    >
      {/* ============================================== */}
      {/* CHATBOT WINDOW                                 */}
      {/* ============================================== */}

      <TokiWindow
        isOpen={isOpen}
        panelId={TOKI_PANEL_ID}
        mode={toki.mode}
        messages={toki.messages}
        status={toki.status}
        error={toki.error}
        onClose={handleClose}
        onReset={toki.resetConversation}
        onSend={toki.sendMessage}
        onRetry={
          toki.canRetry
            ? toki.retryMessage
            : undefined
        }
      />

      {/* ============================================== */}
      {/* FLOATING CHATBOT LAUNCHER                      */}
      {/* ============================================== */}

      <div ref={triggerContainerRef}>
        <TokiTrigger
          isOpen={isOpen}
          onToggle={handleToggle}
          panelId={TOKI_PANEL_ID}
        />
      </div>
    </div>,

    document.body
  );
};

// Unmounting the session cancels pending requests through useToki cleanup.
const Toki = ({ enabled = true, defaultOpen }: TokiProps) =>
  enabled ? <TokiSession defaultOpen={defaultOpen} /> : null;

export default Toki;