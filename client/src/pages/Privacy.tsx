import {
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Database,
  Eye,
  FileText,
  Globe2,
  Info,
  LockKeyhole,
  Mail,
  Minus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

const card = "rounded-3xl border border-white/10 bg-[#11130f]/90 backdrop-blur";
const primary =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#C2F527] px-6 py-3.5 text-sm font-semibold text-[#10120e] shadow-[0_0_40px_-8px_#C2F527] transition hover:bg-[#d5ff63] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";
const outline =
  "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-[#C2F527]/60 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C2F527]";

// Configure a real monitored mailbox before publishing the production privacy notice.
const configuredEmail = String(import.meta.env.VITE_PRIVACY_CONTACT_EMAIL ?? "").trim();
const privacyContact = /^[^\s@<>:]+@[^\s@<>:]+\.[^\s@<>:]+$/.test(configuredEmail)
  ? configuredEmail
  : null;

const principles = [
  {
    icon: Database,
    title: "Data minimization",
    description:
      "Use workload statistics and model selections for cost calculations. Do not include customer records, production prompts or secrets.",
  },
  {
    icon: Eye,
    title: "Understand what is shared",
    description:
      "A future public report should expose a deliberately limited snapshot instead of the private analysis record.",
  },
  {
    icon: LockKeyhole,
    title: "Private by design",
    description:
      "Private results and public snapshots require separate server-side access rules. These safeguards must be implemented and tested before launch.",
  },
];

const sections = [
  {
    id: "workload-data",
    icon: Database,
    title: "Workload information",
    text: "The optimizer is designed to use model and provider selections, task and quality preferences, request volumes, token counts, and optimization settings to calculate estimated costs.",
    bullets: [
      "Choose manual entry when you only need to provide numerical workload statistics.",
      "Use descriptive but non-sensitive workload labels.",
      "Do not paste API keys, access tokens, passwords, confidential business information or personal records.",
    ],
  },
  {
    id: "ai-intake",
    icon: Sparkles,
    title: "Optional AI-assisted intake",
    text: "AI-assisted intake is intended to extract workload parameters from a description. When the live feature is connected, submitted descriptions may be processed by a configured external AI provider.",
    bullets: [
      "Manual input remains an alternative to AI-assisted entry.",
      "Review and correct extracted values before submitting an analysis.",
      "Provider identity, processing terms and retention details must be confirmed before the live feature is enabled.",
    ],
  },
  {
    id: "reports",
    icon: Globe2,
    title: "Public reports and sharing",
    text: "The planned sharing feature creates a separate read-only report accessible through a public link. Anyone receiving a valid link may be able to view that snapshot, so share it only with your intended audience.",
    bullets: [
      "The public response should contain anonymized workload labels, cost estimates, usage, model alternatives and strategy details.",
      "Original workload names, AI intake descriptions and lead contact details must be excluded by the backend.",
      "Link copying is not itself permission control; access and revocation must be enforced on the server.",
      "Review the report before copying its link. A recipient may save or redistribute information they can view.",
    ],
  },
  {
    id: "contact",
    icon: Mail,
    title: "Optional contact information",
    text: "The results interface includes a planned follow-up form. If enabled, it may collect the contact and business details entered by the user for the requested follow-up.",
    bullets: [
      "A contact submission is separate from the optimization calculation.",
      "Contact information must not be exposed through public report links.",
      "The receiving organization, purpose and retention practices must be disclosed before collecting live leads.",
    ],
  },
  {
    id: "storage",
    icon: FileText,
    title: "Storage, retention and service providers",
    text: "The application is currently being developed. Production database retention, browser storage, service logging, AI processing, analytics and deletion behavior have not been finalized or verified.",
    bullets: [
      "Demonstration reports use fictional, pre-defined workload and pricing data.",
      "A production deployment must document what data is stored, who can access it, and how long it is retained.",
      "No claim is made here about encryption guarantees, model-training exclusions, or regulatory compliance.",
    ],
  },
  {
    id: "choices",
    icon: ShieldCheck,
    title: "Your choices",
    text: "Before submitting or sharing information, review what is included and avoid unnecessary sensitive data. A production service must provide a working process for privacy inquiries and data requests.",
    bullets: [
      "Use manual workload entry if you prefer not to submit a free-text description.",
      "Avoid sharing reports containing commercially sensitive estimates.",
      "Deletion, report revocation and other live privacy requests cannot be completed by this frontend page alone.",
    ],
  },
] as const;

const publicFields = [
  "Anonymized workload labels",
  "Estimated spending and savings",
  "Token usage and request counts",
  "Model alternatives and strategies",
];
const privateFields = [
  "Original workload names",
  "Raw AI intake descriptions",
  "Lead contact or company details",
  "Private report identifiers",
];

/* ---------- 3D helpers ---------- */

const CSS = `
@keyframes tw-orbit { to { transform: rotateY(360deg); } }
@keyframes tw-spin { to { transform: rotateY(-360deg); } }
@keyframes tw-counter { from { transform: rotateY(calc(var(--a) * -1)); } to { transform: rotateY(calc(var(--a) * -1 - 360deg)); } }
.tw-orbit { animation: tw-orbit 30s linear infinite; }
.tw-spin { animation: tw-spin 44s linear infinite; }
.tw-counter { animation: tw-counter 30s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .tw-orbit, .tw-spin { animation: none !important; }
  .tw-counter { animation: none !important; transform: rotateY(calc(var(--a) * -1)); }
}
`;

/** Card that tilts toward the pointer and carries a moving glare. */
function TiltCard({
  children,
  className = "",
  max = 9,
}: {
  children: ReactNode;
  className?: string;
  max?: number;
}) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 16 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 16 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx}% ${gy}%, rgba(194,245,39,0.16), transparent 55%)`;
  const move = (e: PointerEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    gx.set(px * 100);
    gy.set(py * 100);
  };
  const leave = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.div
        onPointerMove={move}
        onPointerLeave={leave}
        style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className={`relative h-full ${className}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ background: glare }}
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
        />
        <div style={{ transform: "translateZ(26px)" }} className="relative">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

/* ---------- Hero: the vault ---------- */

const CUBE = 140;

function Vault() {
  const reduce = useReducedMotion();
  const [shared, setShared] = useState(true);
  const ry = useSpring(useMotionValue(-25), { stiffness: 60, damping: 14 });
  const rx = useSpring(useMotionValue(-20), { stiffness: 60, damping: 14 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(-25 + ((e.clientX - r.left) / r.width - 0.5) * 70);
    rx.set(-20 - ((e.clientY - r.top) / r.height - 0.5) * 30);
  };
  const reset = () => {
    ry.set(-25);
    rx.set(-20);
  };
  const face =
    "absolute left-0 top-0 flex size-[140px] flex-col justify-between border border-[#C2F527]/30 p-3 text-[11px] leading-4 text-zinc-400";
  return (
    <div className="mx-auto w-full max-w-lg">
      <div
        onPointerMove={onMove}
        onPointerLeave={reset}
        className="relative h-[470px] touch-none"
        style={{ perspective: 1200 }}
        role="img"
        aria-label={`3D vault. Four private fields stay locked inside; four public snapshot fields ${shared ? "orbit outside it" : "are withheld"}.`}
      >
        <div aria-hidden="true" className="absolute inset-12 rounded-full bg-[#C2F527]/10 blur-[90px]" />
        <motion.div
          className="absolute inset-0"
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        >
          {/* floor ring */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 -ml-[240px] -mt-[240px] size-[480px] rounded-full border border-dashed border-[#C2F527]/25"
            style={{ transform: "translateY(150px) rotateX(90deg)" }}
          />
          {/* private cube */}
          <div className="absolute left-1/2 top-1/2 size-0" style={{ transformStyle: "preserve-3d" }}>
            <div className="tw-spin size-0" style={{ transformStyle: "preserve-3d" }}>
              <div className="absolute -left-[70px] -top-[70px] size-[140px]" style={{ transformStyle: "preserve-3d" }}>
                {privateFields.map((f, i) => (
                  <div
                    key={f}
                    className={face}
                    style={{
                      transform: `rotateY(${i * 90}deg) translateZ(${CUBE / 2}px)`,
                      background: "linear-gradient(160deg, rgba(20,24,14,.92), rgba(8,10,7,.92))",
                      backfaceVisibility: "hidden",
                    }}
                  >
                    <LockKeyhole size={18} className="text-[#C2F527]" />
                    <span>
                      <span className="mb-1 block h-1.5 w-3/4 rounded bg-white/10" />
                      <span className="mb-2 block h-1.5 w-1/2 rounded bg-white/10" />
                      {f}
                    </span>
                  </div>
                ))}
                {[90, -90].map((a) => (
                  <div
                    key={a}
                    className={face}
                    style={{
                      transform: `rotateX(${a}deg) translateZ(${CUBE / 2}px)`,
                      background: "rgba(194,245,39,.08)",
                      boxShadow: a === 90 ? "none" : "0 0 70px #C2F527",
                      backfaceVisibility: "hidden",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
          {/* public ring */}
          <motion.div
            className="absolute left-1/2 top-1/2 size-0"
            style={{ transformStyle: "preserve-3d" }}
            initial={false}
            animate={{ scale: shared ? 1 : 0.3 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 90, damping: 14 }}
          >
            <div className="tw-orbit size-0" style={{ transformStyle: "preserve-3d" }}>
              {publicFields.map((f, i) => (
                <div
                  key={f}
                  className="absolute size-0"
                  style={{ transform: `rotateY(${i * 90}deg) translateZ(215px)`, transformStyle: "preserve-3d" }}
                >
                  <div
                    className="tw-counter size-0"
                    style={{ "--a": `${i * 90}deg`, transformStyle: "preserve-3d" } as CSSProperties}
                  >
                    <span
                      className={`absolute left-0 top-0 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-[#C2F527]/60 bg-[#0d0f0a] px-3.5 py-2 text-xs text-white shadow-[0_0_28px_-6px_#C2F527] transition-opacity duration-300 ${shared ? "opacity-100" : "opacity-0"}`}
                    >
                      <CheckCircle2 size={14} className="text-[#C2F527]" />
                      {f}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
      <div className={`${card} flex flex-wrap items-center justify-between gap-3 p-4`}>
        <p className="max-w-[16rem] text-xs leading-5 text-zinc-400" aria-live="polite">
          {shared
            ? "Planned public link: only the four orbiting fields would be visible. The cube stays private."
            : "Public link off: nothing leaves the private record."}
        </p>
        <button type="button" aria-pressed={shared} onClick={() => setShared((s) => !s)} className={outline}>
          {shared ? "Hide public snapshot" : "Preview public snapshot"}
        </button>
      </div>
      <p className="mt-2 text-center text-xs text-zinc-500">
        Planned sharing design, not a live inspection of a stored report. Move your pointer to turn the vault.
      </p>
    </div>
  );
}

/* ---------- Data viz 1: exposure map ---------- */

const columns = [
  "Public snapshot",
  "AI provider (when connected)",
  "Follow-up recipient",
  "Needs server-side exclusion",
];
const matrix: { name: string; v: [boolean, boolean, boolean, boolean] }[] = [
  { name: "Anonymized workload labels", v: [true, false, false, false] },
  { name: "Estimated spending and savings", v: [true, false, false, false] },
  { name: "Token usage and request counts", v: [true, false, false, false] },
  { name: "Model alternatives and strategies", v: [true, false, false, false] },
  { name: "Original workload names", v: [false, false, false, true] },
  { name: "Raw AI intake descriptions", v: [false, true, false, true] },
  { name: "Lead contact or company details", v: [false, false, true, true] },
  { name: "Private report identifiers", v: [false, false, false, true] },
];

function ExposureMatrix() {
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const ry = useSpring(useMotionValue(0), { stiffness: 80, damping: 16 });
  const rx = useSpring(useMotionValue(14), { stiffness: 80, damping: 16 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 14);
    rx.set(14 - ((e.clientY - r.top) / r.height - 0.5) * 10);
  };
  const totals = columns.map((_, c) => matrix.filter((m) => m.v[c]).length);
  const grid = { gridTemplateColumns: "minmax(190px,1.5fr) repeat(4, minmax(96px,1fr))" };
  return (
    <section aria-labelledby="matrix-title" className="scroll-mt-28">
      <h2 id="matrix-title" className="font-display text-3xl font-semibold tracking-tight">
        Exposure map
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-400">
        Raised tiles show where each kind of information is planned to appear. Point at a row to lift it. The map is built from the design on this page and will change if the design does.
      </p>
      <div
        onPointerMove={onMove}
        onPointerLeave={() => {
          ry.set(0);
          rx.set(14);
          setHover(null);
        }}
        className={`${card} mt-6 overflow-x-auto p-4 sm:p-8`}
        style={{ perspective: 1300 }}
      >
        <motion.div
          className="min-w-[720px]"
          style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
          role="table"
          aria-label="Planned exposure of each data field"
        >
          <div role="row" className="grid gap-2 pb-3 text-xs text-zinc-400" style={grid}>
            <span role="columnheader" className="sr-only">Field</span>
            {columns.map((c) => (
              <span role="columnheader" key={c} className="px-1 text-center leading-4">{c}</span>
            ))}
          </div>
          <div className="space-y-2" style={{ transformStyle: "preserve-3d" }}>
            {matrix.map((row, i) => {
              const active = hover === i;
              return (
                <div
                  key={row.name}
                  role="row"
                  onPointerEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  tabIndex={0}
                  className="grid items-stretch gap-2 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-[#C2F527]"
                  style={{ ...grid, transformStyle: "preserve-3d" }}
                >
                  <span
                    role="rowheader"
                    className={`flex items-center rounded-xl border px-3 py-3 text-sm transition ${active ? "border-[#C2F527]/50 text-white" : "border-white/10 text-zinc-300"}`}
                  >
                    {row.name}
                  </span>
                  {row.v.map((on, c) => {
                    const color = c === 3 ? "#fbbf24" : "#C2F527";
                    return (
                      <span
                        key={c}
                        role="cell"
                        className="grid h-12 place-items-center rounded-xl border transition-[transform,box-shadow,background-color] duration-300"
                        style={{
                          transform: `translateZ(${on ? (active ? 54 : 26) : 0}px)`,
                          background: on ? color : "rgba(255,255,255,.03)",
                          borderColor: on ? color : "rgba(255,255,255,.08)",
                          color: on ? "#10120e" : "#52525b",
                          boxShadow: on ? `0 18px 36px -14px ${color}` : "none",
                        }}
                      >
                        {on ? <CheckCircle2 size={18} /> : <Minus size={16} />}
                        <span className="sr-only">{on ? "Yes" : "No"}</span>
                      </span>
                    );
                  })}
                </div>
              );
            })}
          </div>
          <div role="row" className="mt-5 grid gap-2 border-t border-white/10 pt-4" style={grid}>
            <span role="rowheader" className="self-center text-xs text-zinc-400">
              Fields per column, out of {matrix.length}
            </span>
            {totals.map((t, c) => {
              const color = c === 3 ? "#fbbf24" : "#C2F527";
              return (
                <span key={c} role="cell" className="text-center">
                  <span className="font-display text-2xl font-semibold" style={{ color }}>{t}</span>
                  <span className="mx-auto mt-2 block h-1.5 w-3/4 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full" style={{ width: `${(t / matrix.length) * 100}%`, background: color }} />
                  </span>
                </span>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- Data viz 2: launch readiness gauge ---------- */

const checks = [
  "Provider identity and processing terms confirmed",
  "Retention and deletion behavior documented",
  "Server-side access and revocation tested",
  "Public snapshot verified to exclude private fields",
  "Privacy contact mailbox configured",
];

function Readiness() {
  const [done, setDone] = useState<boolean[]>([false, false, false, false, privacyContact !== null]);
  const count = done.filter(Boolean).length;
  const R = 74;
  const C = 2 * Math.PI * R;
  return (
    <section aria-labelledby="ready-title">
      <TiltCard max={4} className={`${card} p-6 sm:p-8`}>
        <div className="grid items-center gap-8 md:grid-cols-[260px_1fr]">
          <div className="relative mx-auto size-[220px]">
            <svg
              viewBox="0 0 200 200"
              className="size-full -rotate-90"
              role="img"
              aria-label={`${count} of ${checks.length} launch checks complete`}
            >
              <circle cx="100" cy="100" r={R} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="14" />
              <circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke="#C2F527"
                strokeWidth="14"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - count / checks.length)}
                style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.8,.2,1)", filter: "drop-shadow(0 0 10px #C2F527)" }}
              />
            </svg>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <p className="font-display text-5xl font-semibold text-[#C2F527]">{count}/{checks.length}</p>
                <p className="mt-1 text-xs text-zinc-400">launch checks done</p>
              </div>
            </div>
          </div>
          <div>
            <h2 id="ready-title" className="font-display text-2xl font-semibold">Before live data is collected</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              These items are required by the design above. Tick them off as your team verifies them. Progress lives in this page only and is not saved or sent anywhere.
            </p>
            <ul className="mt-5 space-y-2">
              {checks.map((label, i) => {
                const locked = i === 4;
                return (
                  <li key={label}>
                    <label
                      className={`flex items-start gap-3 rounded-xl border border-white/10 bg-black/20 p-3 text-sm text-zinc-300 ${locked ? "opacity-80" : "cursor-pointer hover:border-[#C2F527]/40"}`}
                    >
                      <input
                        type="checkbox"
                        checked={done[i]}
                        disabled={locked}
                        onChange={() => setDone((d) => d.map((v, j) => (j === i ? !v : v)))}
                        className="mt-0.5 size-4 accent-[#C2F527]"
                      />
                      <span>
                        {label}
                        {locked && (
                          <span className="mt-1 block text-xs text-zinc-500">
                            {privacyContact
                              ? "Set from VITE_PRIVACY_CONTACT_EMAIL."
                              : "Not configured. Set VITE_PRIVACY_CONTACT_EMAIL to a monitored mailbox."}
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </TiltCard>
    </section>
  );
}

/* ---------- Page ---------- */

export default function Privacy() {
  const reduce = useReducedMotion();
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[#080a07] px-4 pb-20 pt-6 sm:pt-8 text-white sm:px-6 lg:px-8">
      <style>{CSS}</style>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[750px] bg-[radial-gradient(ellipse_at_top,rgba(194,245,39,0.14),transparent_65%)]"
      />
      <div className="mx-auto max-w-7xl space-y-10 sm:space-y-14 lg:space-y-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.35 }}
          >
            <p className="flex items-center gap-2 text-sm font-medium text-[#C2F527]">
              <LockKeyhole size={17} /> Privacy & data handling
            </p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Your data.
              <br />
              <span className="text-[#C2F527]">Your decisions.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-zinc-400">
              Understand which information TokenWise is designed to use, what a shared report may contain, and the choices available when preparing your workload.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#privacy-details" className={primary}>
                Explore data handling <ArrowRight size={16} />
              </a>
              <Link to="/methodology" className={outline}>
                Calculation methodology <ArrowUpRight size={16} />
              </Link>
            </div>
          </motion.div>
          <Vault />
        </section>

        <div role="note" className="flex gap-3 rounded-2xl border border-[#C2F527]/20 bg-[#C2F527]/5 p-5 text-sm leading-6 text-zinc-300">
          <Info className="mt-0.5 size-5 shrink-0 text-[#C2F527]" />
          <div>
            <p className="font-medium text-[#C2F527]">Development privacy notice</p>
            <p className="mt-1">
              TokenWise is an application in development. This page describes the intended data handling design and current demo scope. It is not a finalized production privacy policy.
            </p>
          </div>
        </div>

        <section aria-label="Privacy design principles" className="grid gap-5 md:grid-cols-3">
          {principles.map(({ icon: Icon, title, description }) => (
            <TiltCard key={title} className={`${card} p-6`}>
              <span className="grid size-12 place-items-center rounded-xl bg-[#C2F527]/10 text-[#C2F527]">
                <Icon size={23} />
              </span>
              <h2 className="mt-5 font-display text-lg font-semibold">{title}</h2>
              <p className="mt-3 text-sm leading-7 text-zinc-400">{description}</p>
            </TiltCard>
          ))}
        </section>

        <ExposureMatrix />
        <Readiness />

        <section id="privacy-details" className="grid scroll-mt-28 gap-6 lg:grid-cols-[240px_1fr]">
          <nav aria-label="Privacy sections" className="self-start rounded-2xl border border-white/10 bg-[#11130f] p-5 lg:sticky lg:top-28">
            <h2 className="font-display text-base font-semibold">On this page</h2>
            <ul className="mt-4 space-y-1">
              {sections.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={() => {
                      const d = document.getElementById(s.id);
                      if (d instanceof HTMLDetailsElement) d.open = true;
                    }}
                    className="block rounded-lg px-3 py-2 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-[#C2F527] focus-visible:outline-2 focus-visible:outline-[#C2F527]"
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <h2 className="mb-5 font-display text-3xl font-semibold tracking-tight">How information is handled</h2>
            <div className="space-y-4">
              {sections.map(({ id, icon: Icon, title, text, bullets }, index) => (
                <details
                  key={id}
                  id={id}
                  open={index === 0 ? true : undefined}
                  className={`${card} group scroll-mt-28 transition hover:border-[#C2F527]/30`}
                >
                  <summary className="flex cursor-pointer list-none items-center gap-4 rounded-3xl p-5 focus-visible:outline-2 focus-visible:outline-[#C2F527] [&::-webkit-details-marker]:hidden sm:p-6">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#C2F527]/10 text-[#C2F527]">
                      <Icon size={21} />
                    </span>
                    <h3 className="flex-1 font-display text-base font-medium sm:text-lg">{title}</h3>
                    <ChevronDown size={19} className="shrink-0 text-zinc-400 transition group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-white/10 p-5 sm:p-6">
                    <p className="text-sm leading-7 text-zinc-300">{text}</p>
                    <ul className="mt-4 space-y-3">
                      {bullets.map((b) => (
                        <li key={b} className="flex items-start gap-3 text-sm leading-6 text-zinc-400">
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#C2F527]" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>

        <TiltCard max={4} className={`${card} border-[#C2F527]/25 p-6 sm:p-8`}>
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-xl font-semibold">Privacy questions</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                {privacyContact
                  ? "Contact the project maintainer with questions about the application's data handling."
                  : "A dedicated privacy contact will be available before the production service begins collecting live data."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {privacyContact && (
                <a href={`mailto:${privacyContact}`} className={outline}>
                  <Mail size={16} /> Contact the maintainer
                </a>
              )}
              <Link to="/optimizer" className={primary}>
                Return to optimizer <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </TiltCard>
      </div>
    </div>
  );
}