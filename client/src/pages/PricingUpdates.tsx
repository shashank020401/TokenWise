import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, BellRing, BellOff, CheckCircle2, Mail, ShieldCheck, AlertCircle, LoaderCircle, Copy } from "lucide-react";
import {
  requestPricingSubscription,
  confirmPricingSubscription,
  unsubscribePricingUpdates,
  subscriptionTokenSchema,
} from "../services/subscriptionService";

type Action = "subscribe" | "confirm" | "unsubscribe";

const wording = {
  subscribe: { heading: "Stay ahead of AI pricing.", description: "Receive future model pricing updates after confirming your email address.", cta: "Request pricing updates", success: "Request received." },
  confirm: { heading: "Confirm your subscription.", description: "Choose Confirm subscription to verify your address and opt in to TokenWise pricing updates.", cta: "Confirm subscription", success: "You're subscribed." },
  unsubscribe: { heading: "Manage your preferences.", description: "Choose Unsubscribe to stop receiving TokenWise pricing update emails. Your optimization reports are unaffected.", cta: "Unsubscribe", success: "You're unsubscribed." },
} as const;

function tokenFromFragment(): string | null {
  const value = new URLSearchParams(window.location.hash.slice(1)).get("token");
  const parsed = subscriptionTokenSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export default function PricingUpdates({ action }: { action: Action }) {
  const data = wording[action];
  const reducedMotion = useReducedMotion();
  const [token] = useState(() => action === "subscribe" ? null : tokenFromFragment());
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [unsubscribeToken, setUnsubscribeToken] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const springX = useSpring(rotateX, { stiffness: 160, damping: 24 });
  const springY = useSpring(rotateY, { stiffness: 160, damping: 24 });
  const invalid = action !== "subscribe" && !token;
  const loading = status === "loading";
  const success = status === "success";
  const Symbol = success ? CheckCircle2 : invalid ? AlertCircle : action === "unsubscribe" ? BellOff : action === "confirm" ? ShieldCheck : BellRing;
  const managePath = unsubscribeToken ? "/pricing-updates/unsubscribe#token=" + unsubscribeToken : null;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Pricing updates | TokenWise";
    // The fragment is not sent in normal HTTP requests. Remove it after capture;
    // never persist tokens to storage, analytics or logs.
    if (action !== "subscribe" && window.location.hash) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    return () => { pending.current?.abort(); pending.current = null; document.title = previousTitle; };
  }, [action]);

  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType !== "mouse") return;
    const r = event.currentTarget.getBoundingClientRect();
    rotateX.set((0.5 - (event.clientY - r.top) / r.height) * 8);
    rotateY.set(((event.clientX - r.left) / r.width - 0.5) * 8);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || success || invalid || (action === "subscribe" && !consent)) return;
    const controller = new AbortController();
    pending.current = controller;
    setStatus("loading");
    setMessage("");
    try {
      if (action === "subscribe") {
        const result = await requestPricingSubscription(email, consent, controller.signal);
        if (controller.signal.aborted) return;
        setMessage(result.message);
      } else if (action === "confirm" && token) {
        const result = await confirmPricingSubscription(token, controller.signal);
        if (controller.signal.aborted) return;
        setUnsubscribeToken(result.unsubscribeToken);
        setMessage(result.message);
      } else if (action === "unsubscribe" && token) {
        const result = await unsubscribePricingUpdates(token, controller.signal);
        if (controller.signal.aborted) return;
        setMessage(result.message);
      } else {
        throw new Error("This link is invalid.");
      }
      setStatus("success");
    } catch (error) {
      if (!controller.signal.aborted) {
        setMessage(error instanceof Error ? error.message : "Unable to complete your request.");
        setStatus("error");
      }
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  }

  async function copyManageLink() {
    if (!managePath) return;
    try {
      await navigator.clipboard.writeText(new URL(managePath, window.location.origin).toString());
      setCopied(true);
    } catch {
      setCopied(false);
      setMessage("Clipboard is unavailable. You can still open the unsubscribe link below.");
    }
  }

  return (
    <div className="relative isolate min-h-dvh overflow-hidden bg-background font-sans text-foreground">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 grid-background opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[440px] w-[min(720px,100vw)] -translate-x-1/2 rounded-full bg-primary/10 blur-[110px]" />
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-7 sm:px-10">
        <Link to="/" aria-label="TokenWise home" className="rounded-lg">
          <img src={import.meta.env.BASE_URL + "logo.png"} alt="TokenWise" className="h-9 w-auto object-contain sm:h-11" />
        </Link>
        <Link to="/optimizer" className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground"><ArrowLeft size={16} /> Optimizer</Link>
      </header>
      <main className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 sm:px-10 lg:min-h-[72vh] lg:grid-cols-[0.95fr_1fr]">
        <div onPointerMove={onMove} onPointerLeave={() => { rotateX.set(0); rotateY.set(0); }} className="relative flex min-h-60 items-center justify-center [perspective:1000px] lg:min-h-[480px]">
          <div aria-hidden="true" className="absolute size-[220px] rounded-full border border-primary/15 sm:size-[320px]" />
          <div aria-hidden="true" className="absolute size-[260px] rounded-full border border-dashed border-border sm:size-[390px]" />
          <motion.div aria-hidden="true" style={reducedMotion ? {} : { rotateX: springX, rotateY: springY, transformStyle: "preserve-3d" }} className="relative flex size-44 items-center justify-center sm:size-64">
            <div className="absolute inset-0 translate-y-5 rounded-[36px] border border-primary/10 bg-surface" />
            <div className="absolute inset-0 translate-y-2.5 rounded-[36px] border border-primary/20 bg-surface" />
            <div className="absolute inset-0 grid place-items-center rounded-[36px] border border-primary/35 bg-linear-to-br from-[#232a12] via-surface to-background shadow-[0_24px_90px_#C2F52720]">
              <div className="grid size-24 place-items-center rounded-3xl border border-primary/20 bg-primary/10 text-primary sm:size-32">
                <Symbol size={64} strokeWidth={1.25} />
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between font-mono text-[10px] text-muted"><span>TOKENWISE</span><span className="size-2 rounded-full bg-primary shadow-[0_0_14px_#C2F527]" /></div>
            </div>
          </motion.div>
        </div>

        <motion.section initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.35 }} aria-labelledby="pricing-heading" className="min-w-0 rounded-[28px] border border-border bg-surface/80 p-6 shadow-2xl backdrop-blur-xl sm:p-10">
          <div className="mb-6 flex items-center gap-2 font-mono text-xs text-primary"><ShieldCheck size={17} /> EMAIL PREFERENCES</div>
          <h1 id="pricing-heading" className="font-display text-4xl font-semibold leading-tight tracking-[-0.045em] sm:text-5xl">
            {invalid ? "This link is unavailable." : success ? data.success : data.heading}
          </h1>
          <p className="mt-4 text-sm leading-7 text-muted">{invalid ? "Reopen the original email link or submit a new subscription request if the confirmation has expired." : success ? message : data.description}</p>
          {invalid ? (
            <Link to="/pricing-updates" className="mt-7 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-background">Request a new link <ArrowRight size={17} /></Link>
          ) : success ? (
            <div role="status" className="mt-7 space-y-4">
              {action === "subscribe" && <p className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-sm text-muted">Your subscription is not active until you confirm. If no message arrives, check your spam folder or request again after the existing link expires.</p>}
              {managePath && (
                <div className="space-y-3 rounded-xl border border-border bg-background/70 p-4">
                  <p className="text-sm text-muted">Keep your private unsubscribe link to change your subscription later.</p>
                  <button type="button" onClick={() => void copyManageLink()} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:border-primary/40"><Copy size={16} />{copied ? "Link copied" : "Copy unsubscribe link"}</button>
                  <Link to={managePath} className="block text-sm text-primary hover:underline">Unsubscribe now</Link>
                </div>
              )}
              <Link to="/optimizer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-background">Back to optimizer <ArrowRight size={17} /></Link>
            </div>
          ) : (
            <form onSubmit={(event) => void submit(event)} className="mt-7 space-y-5" aria-busy={loading}>
              {action === "subscribe" && (
                <>
                  <div>
                    <label htmlFor="pricing-email" className="mb-2 block text-sm font-medium">Email address</label>
                    <div className="relative">
                      <Mail size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
                      <input id="pricing-email" type="email" autoComplete="email" required maxLength={254} value={email} disabled={loading} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-border bg-background/70 py-3.5 pl-11 pr-4 text-sm outline-none focus:border-primary/60" />
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-4 text-sm leading-6 text-muted">
                    <input type="checkbox" required checked={consent} disabled={loading} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-4 shrink-0 accent-primary" />
                    I agree to receive TokenWise pricing updates and understand that I can unsubscribe at any time.
                  </label>
                  <p className="text-xs leading-5 text-muted">Email sending is currently limited to the configured development test recipient.</p>
                </>
              )}
              {status === "error" && <div role="alert" className="flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-400/5 p-4 text-sm text-red-300"><AlertCircle size={18} className="shrink-0" />{message}</div>}
              <button type="submit" disabled={loading || (action === "subscribe" && (!consent || !email.trim()))} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 font-semibold text-background transition hover:shadow-[0_0_30px_#C2F52730] disabled:cursor-not-allowed disabled:opacity-50">
                {loading ? <><LoaderCircle className="animate-spin" size={19} /> Processing…</> : <>{data.cta} <ArrowRight size={18} /></>}
              </button>
            </form>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-xs text-muted">
            <span>Spend Less. Build More.</span><Link to="/privacy" className="hover:text-primary">Privacy policy</Link>
          </div>
        </motion.section>
      </main>
    </div>
  );
}
