import { type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";

export type TokiMood = "idle" | "thinking" | "happy";

export interface TokiAvatarProps {
  size?: number;
  mood?: TokiMood;
  animated?: boolean;
  interactive?: boolean;
  className?: string;
}

const PRIMARY = "#FFF";
const spring = { stiffness: 180, damping: 23, mass: 0.7 } as const;

/**
 * Toki — TokenWise AI Buddy
 * Original CSS-built mascot. No images, SVGs or WebGL required.
 * The avatar is decorative; provide the name on its containing UI.
 */
export default function TokiAvatar({
  size = 56,
  mood = "idle",
  animated = true,
  interactive = false,
  className = "",
}: TokiAvatarProps) {
  const reducedMotion = useReducedMotion();
  const canAnimate = animated && !reducedMotion;
  const canTrack = interactive && !reducedMotion;
  const large = size >= 96;

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const rotateX = useSpring(pointerX, spring);
  const rotateY = useSpring(pointerY, spring);

  function trackPointer(event: PointerEvent<HTMLDivElement>) {
    if (!canTrack) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    pointerX.set(-vertical * 36);
    pointerY.set(horizontal * 42);
  }

  function resetPointer() {
    pointerX.set(0);
    pointerY.set(0);
  }

  return (
    <div
      aria-hidden="true"
      onPointerDown={trackPointer}
      onPointerUp={(event) => { if (event.pointerType !== "mouse") resetPointer(); }}
      onPointerMove={trackPointer}
      onPointerLeave={resetPointer}
      onPointerCancel={resetPointer}
      style={{ width: size, height: size, perspective: size * 5 }}
      className={`relative isolate inline-grid shrink-0 select-none place-items-center ${className}`}
    >
      {/* Soft illumination behind the mascot */}
      <div
        className="pointer-events-none absolute inset-[11%] rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(255,255,255,.28), transparent 70%)",
          filter: `blur(${size * 0.09}px)`,
        }}
      />

      {large && (
        <>
          <div className="pointer-events-none absolute inset-[3%] rounded-full border border-dashed border-white/15" />
          <motion.div
            initial={false}
            animate={canAnimate ? { rotate: 360 } : { rotate: 0 }}
            transition={canAnimate ? { duration: 18, repeat: Infinity, ease: "linear" } : { duration: 0 }}
            className="pointer-events-none absolute inset-[3%] rounded-full"
          >
            <span
              className="absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-white"
              style={{ width: size * 0.035, height: size * 0.035, boxShadow: `0 0 10px ${PRIMARY}` }}
            />
          </motion.div>
        </>
      )}

      {/* Perspective layer follows the pointer when enabled. */}
      <motion.div
        style={{
          rotateX: canTrack ? rotateX : 0,
          rotateY: canTrack ? rotateY : 0,
          transformStyle: "preserve-3d",
        }}
        className="pointer-events-none relative h-full w-full"
      >
        <motion.div
          initial={false}
          animate={canAnimate && large ? { y: [0, -size * 0.025, 0] } : { y: 0 }}
          transition={canAnimate && large ? { duration: 4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
          style={{ transformStyle: "preserve-3d" }}
          className="absolute inset-0"
        >
          {large && Array.from({ length: 8 }, (_, index) => (
            <div key={index}
              className="absolute left-[15%] top-[21%] h-[62%] w-[70%] rounded-[32%] border border-white/25 bg-black"
              style={{ transform: `translateZ(-${index * 1.5}px)` }}
            />
          ))}
          {/* Antenna */}
          <div
            className="absolute left-1/2 top-[8%] h-[14%] w-[4%] -translate-x-1/2 rounded-full"
            style={{ background: "linear-gradient(90deg,#000,#FFF,#000)" }}
          />
          <motion.div
            initial={false}
            animate={canAnimate && mood === "thinking" ? { opacity: [1, 0.45, 1], scale: [1, 0.85, 1] } : { opacity: 1, scale: 1 }}
            transition={canAnimate && mood === "thinking" ? { duration: 0.9, repeat: Infinity } : { duration: 0.2 }}
            className="absolute left-[45%] top-[4%] aspect-square w-[10%] rounded-full border border-white/65"
            style={{
              background: "#FFF",
              boxShadow: "0 0 9px rgba(255,255,255,.65)",
            }}
          />

          {/* Side modules */}
          {["left", "right"].map((side) => (
            <div
              key={side}
              className="absolute top-[39%] h-[29%] w-[15%] rounded-[35%] border border-white/45"
              style={{
                [side]: "6%",
                background: "linear-gradient(130deg,#FFF,#000 45%,#000)",
                boxShadow: "inset 0 1px 2px rgba(255,255,255,.2)",
              }}
            >
              <div className="absolute inset-x-[30%] inset-y-[18%] rounded-full bg-white/65" />
            </div>
          ))}

          {/* Deep shell and metallic face housing */}
          <div
            className="absolute left-[15%] top-[23%] h-[60%] w-[70%] translate-y-[5%] rounded-[32%] bg-black"
            style={{ boxShadow: `0 ${size * 0.075}px ${size * 0.13}px rgba(0,0,0,.55)` }}
          />
          <div
            className="absolute left-[15%] top-[21%] h-[62%] w-[70%] overflow-hidden rounded-[32%] border border-white/65"
            style={{
              background: "#FFF",
              boxShadow: "inset 0 -5px 7px rgba(0,0,0,.32), 0 2px 12px rgba(255,255,255,.2)",
              transform: "translateZ(2px)",
            }}
          >
            {/* Polished reflective highlight */}
            <div className="absolute left-[12%] top-[4%] h-[8%] w-[52%] rounded-full bg-white/30 blur-[1px]" />

            {/* Glass face display */}
            <div
              className="absolute inset-[9%] overflow-hidden rounded-[29%] border border-white/55"
              style={{
                background: "linear-gradient(155deg, rgba(255,255,255,.23), transparent 45%), #000",
                boxShadow: "inset 0 3px 8px rgba(0,0,0,.64)",
              }}
            >
              <div className="absolute inset-x-[8%] top-[5%] h-[14%] rounded-full bg-white/[0.07] blur-[1px]" />

              {/* Eyes change shape while Toki is thinking or happy. */}
              <motion.div
                initial={false}
                animate={canAnimate && mood !== "thinking"
                  ? { scaleY: [1, 1, 0.14, 1, 1] }
                  : { scaleY: mood === "thinking" ? 0.56 : 1 }}
                transition={canAnimate && mood !== "thinking"
                  ? { duration: 4.6, times: [0, 0.88, 0.91, 0.94, 1], repeat: Infinity, repeatDelay: 0.8 }
                  : { duration: 0.18 }}
                className="absolute inset-x-[17%] top-[27%] flex h-[36%] items-center justify-between"
              >
                {[0, 1].map((eye) => (
                  <div
                    key={eye}
                    className={`relative h-full w-[30%] overflow-hidden ${mood === "happy" ? "rounded-t-full rounded-b-[35%]" : "rounded-[42%]"}`}
                    style={{
                      background: "#FFF",
                      boxShadow: `0 0 ${size * 0.09}px rgba(255,255,255,.65)`,
                    }}
                  >
                    <span className="absolute left-[20%] top-[12%] h-[22%] w-[33%] rounded-full bg-white/75" />
                  </div>
                ))}
              </motion.div>

              {/* Mouth / thinking indicator */}
              {mood === "thinking" ? (
                <div className="absolute inset-x-[30%] bottom-[15%] flex h-[8%] items-center justify-between">
                  {[0, 1, 2].map((dot) => (
                    <motion.span
                      key={dot}
                      initial={false}
                      animate={canAnimate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
                      transition={canAnimate ? { duration: 0.9, delay: dot * 0.15, repeat: Infinity } : { duration: 0 }}
                      className="aspect-square w-[17%] rounded-full bg-white"
                    />
                  ))}
                </div>
              ) : (
                <div
                  className={`absolute left-1/2 -translate-x-1/2 rounded-b-full border-b-[1.5px] border-white ${mood === "happy" ? "bottom-[12%] h-[13%] w-[24%]" : "bottom-[13%] h-[9%] w-[20%]"}`}
                  style={{ boxShadow: "0 2px 4px rgba(255,255,255,.18)" }}
                />
              )}
            </div>
          </div>

          {/* Small metallic chin detail */}
          <div className="absolute bottom-[11%] left-1/2 h-[3%] w-[15%] -translate-x-1/2 rounded-full bg-white/35" />
        </motion.div>
      </motion.div>
    </div>
  );
}
