import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Home,
  Radar as RadarIcon,
  SlidersHorizontal,
} from "lucide-react";

const primary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#C2F527] px-6 py-3 text-sm font-semibold text-[#0a0c07] shadow-[0_0_40px_-8px_#C2F527] transition hover:bg-[#d5ff63] hover:shadow-[0_0_44px_rgba(194,245,39,0.3)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const secondary =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white transition hover:border-[#C2F527]/60 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";

// Pages the radar compares the missing address against. Adjust to match your router.
const ROUTES = [
  { path: "/", label: "Home" },
  { path: "/optimizer", label: "Optimizer" },
  { path: "/methodology", label: "Methodology" },
  { path: "/privacy", label: "Privacy" },
];

/* ---------- route similarity (real data for the radar) ---------- */

const normalize = (raw: string) => {
  let p = raw;
  try {
    p = decodeURIComponent(raw);
  } catch {
    /* keep raw */
  }
  return (p.toLowerCase().replace(/\/+$/, "") || "/").slice(0, 80);
};

const levenshtein = (a: string, b: string) => {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    prev = cur;
  }
  return prev[b.length];
};

const CSS = `
@keyframes tw-sway { 0%,100% { transform: rotateY(-16deg) rotateX(4deg); } 50% { transform: rotateY(16deg) rotateX(-4deg); } }
@keyframes tw-spinz { to { transform: rotateZ(360deg); } }
@keyframes tw-bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
@keyframes tw-shadow { 0%,100% { transform: translateX(-50%) scale(1); opacity:.6; } 50% { transform: translateX(-50%) scale(.82); opacity:.35; } }
@keyframes tw-sweep { to { transform: rotate(360deg); } }
@keyframes tw-ping { 0% { transform: scale(.6); opacity:.8; } 100% { transform: scale(2.4); opacity:0; } }
.tw-sway { animation: tw-sway 7s ease-in-out infinite; }
.tw-spinz { animation: tw-spinz 18s linear infinite; }
.tw-bob { animation: tw-bob 5s ease-in-out infinite; }
.tw-shadow { animation: tw-shadow 5s ease-in-out infinite; }
.tw-sweep { animation: tw-sweep 5s linear infinite; }
.tw-ping { animation: tw-ping 2.4s ease-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .tw-sway, .tw-spinz, .tw-bob, .tw-shadow, .tw-sweep, .tw-ping { animation: none !important; }
}
`;

/* ---------- 3D lost token ---------- */

const shards = [
  { l: 10, t: 24, z: 70, s: 12, d: 0 },
  { l: 84, t: 18, z: -50, s: 9, d: 1 },
  { l: 90, t: 62, z: 60, s: 14, d: 2 },
  { l: 6, t: 70, z: -70, s: 8, d: 0.6 },
  { l: 26, t: 90, z: 40, s: 7, d: 1.4 },
  { l: 70, t: 92, z: -30, s: 10, d: 2.2 },
  { l: 48, t: 4, z: 90, s: 6, d: 1.8 },
  { l: 18, t: 46, z: -90, s: 6, d: 0.3 },
];

function LostToken() {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 140, damping: 22 });
  const rotateY = useSpring(y, { stiffness: 140, damping: 22 });
  const flipTarget = useRef(0);
  const flip = useSpring(useMotionValue(0), { stiffness: 60, damping: 12 });

  const reset = () => {
    x.set(0);
    y.set(0);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    if (!b.width || !b.height) return;
    x.set(-((e.clientY - b.top) / b.height - 0.5) * 34);
    y.set(((e.clientX - b.left) / b.width - 0.5) * 44);
  };
  const spin = () => {
    if (reduce) return;
    flipTarget.current += 360;
    flip.set(flipTarget.current);
  };

  const layers = Array.from({ length: 16 }, (_, i) => i);
  return (
    <div
      aria-hidden="true"
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onPointerCancel={reset}
      onClick={spin}
      style={{ perspective: 1200 }}
      className="relative mx-auto aspect-square w-full max-w-[480px] cursor-pointer select-none"
    >
      <div className="absolute inset-[12%] rounded-full bg-[#C2F527]/10 blur-[80px]" />
      <div
        className="absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse,black_25%,transparent_74%)]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(194,245,39,.12) 1px, transparent 1px),linear-gradient(90deg,rgba(194,245,39,.12) 1px,transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <motion.div
        style={{
          rotateX: reduce ? 0 : rotateX,
          rotateY: reduce ? 0 : rotateY,
          transformStyle: "preserve-3d",
        }}
        className="absolute inset-0"
      >
        {/* orbital guides */}
        <div className="absolute inset-[5%] rounded-full border border-dashed border-white/10" />
        <div className="absolute inset-[10%] rounded-full border border-[#C2F527]/20" style={{ transform: "rotateX(62deg) rotateZ(-28deg)" }} />
        <div className="absolute inset-[10%] rounded-full border border-white/15" style={{ transform: "rotateY(65deg) rotateZ(30deg)" }} />
        {/* orbiting mini tokens on a tilted plane */}
        <div className="absolute inset-[4%]" style={{ transform: "rotateX(70deg)", transformStyle: "preserve-3d" }}>
          <div className="absolute inset-0 rounded-full border border-[#C2F527]/25" />
          <div className="tw-spinz absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
            {[0, 120, 240].map((a) => (
              <span
                key={a}
                className="absolute left-1/2 top-1/2 grid size-7 place-items-center rounded-full border border-[#C2F527]/70 bg-[#1a2509] font-mono text-[10px] font-bold text-[#C2F527] shadow-[0_0_18px_#C2F527]"
                style={{ transform: `translate(-50%,-50%) rotateZ(${a}deg) translateY(-210%) rotateZ(${-a}deg)` }}
              >
                T
              </span>
            ))}
          </div>
        </div>
        {/* floating shards at different depths */}
        {shards.map((s, i) => (
          <span
            key={i}
            className="tw-bob absolute rounded-[3px] border border-[#C2F527]/60 bg-[#C2F527]/20"
            style={{
              left: `${s.l}%`,
              top: `${s.t}%`,
              width: s.s,
              height: s.s,
              animationDelay: `${s.d}s`,
              transform: `translateZ(${s.z}px) rotate(${i * 27}deg)`,
            }}
          />
        ))}
        <div className="tw-shadow absolute bottom-[8%] left-1/2 h-[6%] w-[42%] rounded-full bg-black blur-xl" />

        {/* the coin: 16 stacked rim discs plus front and back faces */}
        <div className="tw-bob absolute inset-[24%]" style={{ transformStyle: "preserve-3d" }}>
          <motion.div className="absolute inset-0" style={{ rotateY: flip, transformStyle: "preserve-3d" }}>
            <div className="tw-sway absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
              {layers.map((i) => (
                <div
                  key={i}
                  className="absolute inset-0 rounded-full border border-[#708d19]"
                  style={{
                    transform: `translateZ(${(i - 7.5) * 2}px)`,
                    background: i % 2 ? "#34470b" : "#2a3a09",
                  }}
                />
              ))}
              <div
                className="absolute inset-0 overflow-hidden rounded-full border border-[#C2F527]/70 bg-[radial-gradient(circle_at_34%_22%,#cbf84d_0%,#8ab719_24%,#354d0b_58%,#121d05_100%)] shadow-[inset_0_2px_8px_rgba(255,255,255,0.28),0_0_50px_rgba(194,245,39,0.25)]"
                style={{ transform: "translateZ(17px)", backfaceVisibility: "hidden" }}
              >
                <div className="absolute inset-[9%] rounded-full border border-[#dfff8b]/35" />
                <div className="absolute inset-[17%] rounded-full border border-[#dfff8b]/20 bg-[#080a07]/45 shadow-[inset_0_8px_25px_rgba(0,0,0,0.4)]" />
                <div className="absolute inset-0 grid place-items-center">
                  <span className="font-display text-[clamp(2.6rem,9vw,5.2rem)] font-bold leading-none tracking-[-0.09em] text-[#e4ffa1] drop-shadow-[0_4px_2px_rgba(0,0,0,.6)]">404</span>
                </div>
                <div className="absolute -left-[15%] top-[16%] h-[15%] w-[130%] rotate-[-25deg] bg-white/10 blur-md" />
              </div>
              <div
                className="absolute inset-0 grid place-items-center overflow-hidden rounded-full border border-[#C2F527]/50 bg-[radial-gradient(circle_at_60%_25%,#a9d62e_0%,#4d6a10_40%,#141f05_100%)]"
                style={{ transform: "rotateY(180deg) translateZ(17px)", backfaceVisibility: "hidden" }}
              >
                <div className="absolute inset-[12%] rounded-full border border-[#dfff8b]/30" />
                <span className="font-display text-[clamp(3rem,10vw,6rem)] font-bold text-[#e4ffa1]/90">?</span>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
      <p className="pointer-events-none absolute inset-x-0 -bottom-1 text-center text-xs text-zinc-500">Click the token to flip it</p>
    </div>
  );
}

/* ---------- data viz: route radar ---------- */

function RouteRadar({ requested }: { requested: string }) {
  const reduce = useReducedMotion();
  const [hot, setHot] = useState<string | null>(null);
  const tilt = useSpring(useMotionValue(58), { stiffness: 80, damping: 16 });
  const counter = useTransform(tilt, (v) => -v);

  const rows = useMemo(() => {
    const q = normalize(requested);
    return ROUTES.map((r) => {
      const d = levenshtein(q, r.path);
      const sim = Math.max(0, 1 - d / Math.max(q.length, r.path.length, 1));
      return { ...r, d, sim };
    }).sort((a, b) => b.sim - a.sim);
  }, [requested]);

  const best = rows[0];
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const b = e.currentTarget.getBoundingClientRect();
    tilt.set(52 + ((e.clientY - b.top) / b.height) * 16);
  };

  return (
    <section aria-labelledby="radar-title" className="grid items-center gap-10 lg:grid-cols-[1fr_1fr]">
      <div
        onPointerMove={onMove}
        onPointerLeave={() => tilt.set(58)}
        className="relative mx-auto aspect-square w-full max-w-[460px]"
        style={{ perspective: 1100 }}
      >
        <motion.div className="absolute inset-0" style={{ rotateX: tilt, transformStyle: "preserve-3d" }}>
          <div
            className="absolute inset-0 overflow-hidden rounded-full border border-[#C2F527]/30 bg-[radial-gradient(circle,rgba(194,245,39,0.10),rgba(8,10,7,0.9)_70%)] shadow-[0_0_80px_-20px_#C2F527]"
          >
            {[25, 50, 75].map((p) => (
              <div key={p} className="absolute rounded-full border border-white/10" style={{ inset: `${(100 - p) / 2}%` }} />
            ))}
            <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
            <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
            <div
              className="tw-sweep absolute inset-0 rounded-full"
              style={{ background: "conic-gradient(from 0deg, rgba(194,245,39,0.38), transparent 28%)" }}
            />
          </div>
          {/* the requested address sits at the centre */}
          <div className="absolute left-1/2 top-1/2 size-0" style={{ transformStyle: "preserve-3d" }}>
            <motion.div style={{ rotateX: counter, z: 20, transformStyle: "preserve-3d" }} className="absolute -left-4 -top-4 grid size-8 place-items-center">
              <span className="tw-ping absolute size-8 rounded-full border border-[#C2F527]" />
              <span className="size-3.5 rounded-full bg-[#C2F527] shadow-[0_0_18px_#C2F527]" />
            </motion.div>
          </div>
          {rows.map((r, i) => {
            const angle = (i / rows.length) * Math.PI * 2 - Math.PI / 2 + 0.4;
            const radius = 0.24 + 0.68 * (1 - r.sim);
            const active = hot === r.path || (hot === null && r === best);
            return (
              <div
                key={r.path}
                className="absolute"
                style={{
                  left: `${50 + Math.cos(angle) * radius * 50}%`,
                  top: `${50 + Math.sin(angle) * radius * 50}%`,
                  transformStyle: "preserve-3d",
                }}
              >
                <motion.div style={{ rotateX: counter, z: active ? 60 : 36, transformStyle: "preserve-3d" }}>
                  <Link
                    to={r.path}
                    onPointerEnter={() => setHot(r.path)}
                    onPointerLeave={() => setHot(null)}
                    onFocus={() => setHot(r.path)}
                    onBlur={() => setHot(null)}
                    className={`flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1 rounded-xl border px-3 py-1.5 text-center font-mono text-[11px] backdrop-blur transition focus-visible:outline-2 focus-visible:outline-[#C2F527] ${active ? "border-[#C2F527] bg-[#C2F527] text-[#0a0c07] shadow-[0_0_30px_#C2F527]" : "border-white/20 bg-[#0d0f0a]/90 text-zinc-200"}`}
                  >
                    {r.path}
                    <span className={active ? "text-[#0a0c07]/70" : "text-zinc-500"}>{Math.round(r.sim * 100)}%</span>
                  </Link>
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>

      <div>
        <p className="flex items-center gap-2 text-sm font-medium text-[#C2F527]">
          <RadarIcon size={17} /> Route radar
        </p>
        <h2 id="radar-title" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Where did you mean to go?
        </h2>
        <p className="mt-3 max-w-lg text-sm leading-7 text-zinc-400">
          The centre is the address you asked for. Pages closer to it look more like what you typed. Similarity is a spelling-based guess (edit distance), not a promise that the page is what you meant.
        </p>
        {best.sim >= 0.4 && (
          <p className="mt-4 text-sm text-zinc-300">
            Did you mean{" "}
            <Link to={best.path} className="font-mono text-[#C2F527] underline decoration-[#C2F527]/40 underline-offset-4 hover:decoration-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]">
              {best.path}
            </Link>
            ?
          </p>
        )}
        <ul className="mt-6 space-y-3">
          {rows.map((r) => (
            <li key={r.path}>
              <Link
                to={r.path}
                onPointerEnter={() => setHot(r.path)}
                onPointerLeave={() => setHot(null)}
                className={`block rounded-2xl border p-4 transition focus-visible:outline-2 focus-visible:outline-[#C2F527] ${hot === r.path ? "border-[#C2F527]/60 bg-[#C2F527]/5" : "border-white/10 bg-[#11130f]/90"}`}
              >
                <span className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-white">
                    {r.label} <span className="font-mono text-xs text-zinc-500">{r.path}</span>
                  </span>
                  <span className="font-mono text-[#C2F527]">{Math.round(r.sim * 100)}% match</span>
                </span>
                <span className="mt-3 block h-2 overflow-hidden rounded-full bg-white/5">
                  <motion.span
                    initial={false}
                    animate={{ width: `${Math.max(r.sim * 100, 2)}%` }}
                    transition={{ duration: reduce ? 0 : 0.6 }}
                    className="block h-full rounded-full bg-[#C2F527] shadow-[0_0_14px_#C2F527]"
                  />
                </span>
                <span className="mt-2 block text-xs text-zinc-500">{r.d} character edits away</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- page ---------- */

export default function NotFound() {
  const reduce = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Page not found | TokenWise";
    window.scrollTo({ top: 0, behavior: "instant" });
    headingRef.current?.focus({ preventScroll: true });
    return () => {
      document.title = previousTitle;
    };
  }, []);

  return (
    <div className="relative isolate min-h-[75svh] overflow-hidden bg-[#080a07] px-4 pb-20 pt-6 sm:pt-8 text-white sm:px-6 lg:px-8">
      <style>{CSS}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_30%,rgba(194,245,39,0.12),transparent_62%)]" />

      <div className="mx-auto w-full max-w-7xl space-y-10 sm:space-y-14 lg:space-y-16">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.45 }}
            className="order-2 text-center lg:order-1 lg:text-left"
          >
            <p className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#C2F527]/25 bg-[#C2F527]/5 px-3 py-1.5 font-mono text-xs text-[#C2F527]">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#C2F527]" />
              <span className="truncate">Error 404 · {pathname}</span>
            </p>

            <h1
              ref={headingRef}
              tabIndex={-1}
              className="mt-6 font-display text-[clamp(2.6rem,7vw,5.25rem)] font-semibold leading-[1.05] tracking-[-0.055em] outline-none"
            >
              Looks like you
              <br className="hidden sm:block" />{" "}
              <span className="text-[#C2F527]">lost a token.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-zinc-400 lg:mx-0">
              The page you’re looking for doesn’t exist or may have moved. Let’s get you back to optimizing your AI spending.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to="/" className={primary}>
                <Home size={17} /> Back to home <ArrowRight size={16} />
              </Link>
              <Link to="/optimizer" className={secondary}>
                <SlidersHorizontal size={17} /> Open optimizer
              </Link>
            </div>

            <div className="mt-9 border-t border-white/10 pt-5">
              <Link
                to="/methodology"
                className="inline-flex items-center gap-2 text-sm text-zinc-400 transition hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]"
              >
                <BookOpen size={16} /> Learn how TokenWise works
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </motion.section>

          <div className="order-1 mx-auto w-full max-w-[340px] sm:max-w-[420px] lg:order-2 lg:max-w-none">
            <LostToken />
          </div>
        </div>

        <RouteRadar requested={pathname} />
      </div>
    </div>
  );
}
