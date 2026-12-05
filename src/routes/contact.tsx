import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, CalendarDays, Check, CornerDownLeft } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { STUDIO_NAME } from "@/lib/site";
import {
  HOUR_OPTIONS,
  INCLUDED,
  QUOTE_EVENTS,
  estimate,
  formatCAD,
  type QuoteEvent,
} from "@/lib/estimate";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Get a Quote — ALPRODA Photobooth & Event Photography" },
      {
        name: "description",
        content:
          "Five quick questions — event, date, location, hours and contact — and get a sample estimate for your wedding, corporate, campus or private event.",
      },
      { property: "og:title", content: "Get a Quote — ALPRODA" },
      {
        property: "og:description",
        content:
          "Answer five questions and see a sample estimate for your event in Toronto & the GTA.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quote,
});

const EMAIL = "hello@alproda.com";
const LETTERS = "ABCDEF";
const CITIES = ["Toronto", "Mississauga", "Markham", "Vaughan", "Oakville"];
const TOTAL = 5;

type Answers = {
  kind: QuoteEvent | "";
  date: string;
  location: string;
  hours: number | 0;
  name: string;
  email: string;
  phone: string;
};
const EMPTY: Answers = {
  kind: "",
  date: "",
  location: "",
  hours: 0,
  name: "",
  email: "",
  phone: "",
};

const contactSchema = z.object({
  name: z.string().trim().min(1, "Tell us your name").max(100, "That name is a little long"),
  email: z.string().trim().email("That email doesn't look right").max(255),
  phone: z
    .string()
    .trim()
    .max(30, "That number is too long")
    .regex(/^[0-9+()\-.\s]*$/, "Numbers only, please"),
});

function validate(step: number, a: Answers, today?: string): string | null {
  if (step === 0 && !a.kind) return "Pick one to continue";
  if (step === 1) {
    if (!a.date) return "Choose a date — a rough one is fine";
    if (today && a.date < today) return "That date has already passed";
  }
  if (step === 2) {
    const l = a.location.trim();
    if (!l) return "Where's the party?";
    if (l.length > 120) return "Keep it under 120 characters";
  }
  if (step === 3 && !a.hours) return "Pick how long you need us";
  if (step === 4) {
    const r = contactSchema.safeParse(a);
    if (!r.success) return r.error.issues[0]?.message ?? "Check your details";
  }
  return null;
}

const label = (k: Answers["kind"]) => QUOTE_EVENTS.find((e) => e.id === k)?.label ?? "";
const prettyDate = (d: string) =>
  d
    ? new Date(`${d}T12:00:00`).toLocaleDateString("en-CA", {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "";

function mailto(a: Answers) {
  const est = a.kind && a.hours ? estimate(a.kind, a.hours) : null;
  const body = [
    `Event: ${label(a.kind)}`,
    `Date: ${prettyDate(a.date)}`,
    `Location: ${a.location.trim()}`,
    `Hours: ${a.hours}`,
    `Name: ${a.name.trim()}`,
    `Email: ${a.email.trim()}`,
    `Phone: ${a.phone.trim() || "—"}`,
    "",
    est ? `Sample estimate shown on site: ${formatCAD(est.total)}` : "",
  ].join("\n");
  return `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request — ${label(a.kind)}`)}&body=${encodeURIComponent(body)}`;
}

/* ------------------------------------------------------------------ */

const bigInput =
  "w-full border-0 border-b-2 border-foreground/25 bg-transparent pb-2 font-display text-3xl text-foreground outline-none transition-colors placeholder:text-foreground/25 focus:border-primary md:text-5xl";

function QuestionHead({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="mb-8">
      <p className="hud mb-3 flex items-center gap-2 text-primary">
        <span>{n}</span>
        <span aria-hidden>→</span>
        <span className="text-foreground/50">
          Question {n} of {TOTAL}
        </span>
      </p>
      <h2 className="font-display text-4xl leading-[1] md:text-6xl">{title}</h2>
      {hint && <p className="mt-3 text-lg text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Choice({
  letter,
  on,
  onClick,
  title,
  hint,
}: {
  letter: string;
  on: boolean;
  onClick: () => void;
  title: string;
  hint?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      whileTap={{ scale: 0.98 }}
      animate={on ? { scale: [1, 1.02, 1] } : {}}
      transition={{ duration: 0.3 }}
      className={`group flex w-full items-center gap-4 rounded-md border px-4 py-3 text-left transition-colors ${
        on
          ? "border-primary bg-primary/15"
          : "border-foreground/20 bg-card/50 hover:border-foreground/50"
      }`}
    >
      <span
        className={`hud flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border ${
          on
            ? "border-primary bg-primary text-primary-foreground"
            : "border-foreground/30 text-foreground/70"
        }`}
      >
        {letter}
      </span>
      <span className="flex-1">
        <span className="block text-lg leading-tight">{title}</span>
        {hint && <span className="block text-sm text-muted-foreground">{hint}</span>}
      </span>
      {on && <Check className="text-primary" />}
    </motion.button>
  );
}

function OkRow({ error, last }: { error: string | null; last?: boolean }) {
  return (
    <div className="mt-8 flex flex-wrap items-center gap-4">
      <Button type="submit" variant="shutter" size="lg" className="h-11 px-6">
        {last ? "See my estimate" : "OK"} <Check />
      </Button>
      <span className="hud hidden items-center gap-1 text-foreground/45 sm:flex">
        press <span className="text-foreground/75">Enter</span>{" "}
        <CornerDownLeft className="!size-3" />
      </span>
      <AnimatePresence>
        {error && (
          <motion.span
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="w-full rounded-sm bg-destructive/15 px-3 py-2 text-sm text-destructive-foreground sm:w-auto"
          >
            ⚠ {error}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function toISO(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const fromISO = (v: string) => (v ? new Date(`${v}T12:00:00`) : undefined);

function DateField({
  value,
  min,
  onChange,
}: {
  value: string;
  min?: string | undefined;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = fromISO(value);
  const minDate = fromISO(min ?? "");
  return (
    <div className="max-w-md">
      {/* The calendar button sits on the same row as the typed date, above the underline. */}
      <div className="flex items-center gap-4 border-b-2 border-foreground/25 pb-3 transition-colors focus-within:border-primary">
        <input
          autoFocus
          type="date"
          aria-label="Event date"
          min={min}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="date-input min-w-0 flex-1 border-0 bg-transparent font-display text-3xl text-foreground outline-none [color-scheme:dark] md:text-5xl"
        />
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <motion.button
              type="button"
              aria-label="Open calendar"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              animate={
                value ? {} : { boxShadow: ["0 0 0 0 var(--primary)", "0 0 0 10px transparent"] }
              }
              transition={value ? {} : { duration: 1.6, repeat: Infinity }}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-glow"
            >
              <CalendarDays className="!size-7" />
            </motion.button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto border-border bg-card p-0">
            <Calendar
              mode="single"
              {...(selected ? { selected } : {})}
              {...(selected || minDate ? { defaultMonth: (selected ?? minDate)! } : {})}
              {...(minDate ? { disabled: { before: minDate } } : {})}
              onSelect={(d) => {
                if (!d) return;
                onChange(toISO(d));
                setOpen(false);
              }}
              className="bg-card [--cell-size:2.5rem]"
            />
          </PopoverContent>
        </Popover>
      </div>
      <p className="hud mt-3 text-foreground/50">Type it in, or tap the calendar to pick a day</p>
    </div>
  );
}

const STEP_NAMES = ["Event", "Date", "Location", "Hours", "Contact"];

function Stepper({
  step,
  reachable,
  a,
  onGo,
}: {
  step: number;
  reachable: number;
  a: Answers;
  onGo: (i: number) => void;
}) {
  const summary = [
    label(a.kind),
    a.date
      ? new Date(`${a.date}T12:00:00`).toLocaleDateString("en-CA", {
          month: "short",
          day: "numeric",
        })
      : "",
    a.location.trim(),
    a.hours ? `${a.hours} hrs` : "",
    a.name.trim(),
    "",
  ];
  const items = [...STEP_NAMES, "Estimate"];
  return (
    <nav aria-label="Quote progress" className="mx-auto w-full max-w-[1200px]">
      <ol className="grid grid-cols-6 gap-1.5 md:gap-3">
        {items.map((name, i) => {
          const current = i === step;
          const can = i <= reachable && !current;
          const filled = i < step || (i <= reachable && i < TOTAL && summary[i]);
          return (
            <li key={name}>
              <button
                type="button"
                disabled={!can}
                aria-current={current ? "step" : undefined}
                onClick={() => onGo(i)}
                className="group block w-full text-left disabled:cursor-default"
              >
                <span className="relative block h-1.5 overflow-hidden rounded-full bg-foreground/15">
                  <motion.span
                    className={`absolute inset-y-0 left-0 rounded-full ${current ? "bg-accent" : "bg-primary"}`}
                    initial={false}
                    animate={{ width: current ? "100%" : filled ? "100%" : "0%" }}
                    transition={{ type: "spring", stiffness: 140, damping: 22 }}
                  />
                </span>
                <span
                  className={`hud mt-2 flex items-center gap-1 transition-colors ${
                    current
                      ? "text-accent"
                      : can
                        ? "text-foreground/80 group-hover:text-primary"
                        : "text-foreground/35"
                  }`}
                >
                  <span>{i < TOTAL ? i + 1 : "★"}</span>
                  <span className="hidden sm:inline">{name}</span>
                </span>
                <span className="mt-0.5 hidden truncate text-xs text-muted-foreground md:block">
                  {summary[i] || "\u00a0"}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="hud mt-3 text-foreground/40">Tap any answered step to go back and change it.</p>
    </nav>
  );
}

/* ------------------------------------------------------------------ */

function Estimate({ a, onEdit, onReset }: { a: Answers; onEdit: () => void; onReset: () => void }) {
  const est = estimate(a.kind as QuoteEvent, a.hours);
  const mv = useMotionValue(0);
  const shown = useTransform(mv, (v) => formatCAD(Math.round(v / 5) * 5));
  useEffect(() => {
    const c = animate(mv, est.total, { duration: 1.6, ease: [0.22, 1, 0.36, 1], delay: 0.5 });
    return () => c.stop();
  }, [est.total, mv]);

  const rows: [string, string][] = [
    ["Event", label(a.kind)],
    ["Date", prettyDate(a.date)],
    ["Location", a.location.trim()],
    ["Coverage", `${a.hours} hours`],
    ["Contact", [a.name.trim(), a.email.trim(), a.phone.trim()].filter(Boolean).join(" · ")],
  ];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      <div>
        <p className="hud mb-4 text-accent">● Developed — sample estimate</p>
        <h2 className="font-display text-4xl leading-[1] md:text-6xl">
          Thanks, {a.name.trim().split(" ")[0]}. Here's your frame.
        </h2>
        <div className="mt-10">
          <span className="hud text-foreground/50">Estimated total</span>
          <motion.p className="font-display text-[clamp(4rem,12vw,9rem)] leading-none text-primary">
            {shown}
          </motion.p>
          <p className="mt-2 text-muted-foreground">
            {a.hours} hours × {formatCAD(est.rate)}/hr · {label(a.kind)}
          </p>
        </div>
        <ul className="mt-8 grid gap-2 sm:grid-cols-2">
          {INCLUDED.map((it, i) => (
            <motion.li
              key={it}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.1 }}
              className="flex items-start gap-2 text-sm"
            >
              <Check className="mt-0.5 size-4 shrink-0 text-accent" /> {it}
            </motion.li>
          ))}
        </ul>
        <p className="hud mt-8 max-w-md text-foreground/45">
          Sample pricing only — your final quote is confirmed by {STUDIO_NAME} after a quick chat.
        </p>
      </div>

      {/* The receipt, printed like a booth strip */}
      <motion.div
        initial={{ y: 60, opacity: 0, rotate: 2 }}
        animate={{ y: 0, opacity: 1, rotate: -1.5 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="rounded-md bg-paper p-6 text-paper-foreground shadow-print md:p-8"
      >
        <div className="flex items-center justify-between border-b border-ink/15 pb-4">
          <span className="hud text-ink/60">Quote — {STUDIO_NAME}</span>
          <span className="hud text-ink/40">No. {String(est.total).padStart(5, "0")}</span>
        </div>
        <dl className="mt-4 space-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-6 border-b border-ink/10 pb-2">
              <dt className="hud shrink-0 text-ink/50">{k}</dt>
              <dd className="text-right text-ink">{v}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-6 pt-2">
            <dt className="hud text-ink/70">Sample total</dt>
            <dd className="font-display text-3xl leading-none text-ink">{formatCAD(est.total)}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-col gap-3">
          <Button asChild variant="shutter" size="xl">
            <a href={mailto(a)}>Send to {STUDIO_NAME}</a>
          </Button>
          <div className="flex gap-3">
            <Button
              variant="ghost"
              className="flex-1 text-ink/70 hover:bg-ink/5 hover:text-ink"
              onClick={onEdit}
            >
              Edit answers
            </Button>
            <Button
              variant="ghost"
              className="flex-1 text-ink/70 hover:bg-ink/5 hover:text-ink"
              onClick={onReset}
            >
              Start over
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Quote() {
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [a, setA] = useState<Answers>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [today, setToday] = useState<string>();
  const advanceTimer = useRef<number | undefined>(undefined);
  const estimateTracked = useRef(false);

  useEffect(() => {
    setToday(toISO(new Date()));
    return () => window.clearTimeout(advanceTimer.current);
  }, []);

  const set = <K extends keyof Answers>(k: K, v: Answers[K]) => {
    setError(null);
    setA((p) => ({ ...p, [k]: v }));
  };

  const go = useCallback(
    (to: number) => {
      if (
        to === TOTAL &&
        !estimateTracked.current &&
        Array.from({ length: TOTAL }, (_, i) => validate(i, a, today)).every(
          (error) => error === null,
        )
      ) {
        window.__lovableEvents?.track?.("project.quote_estimate_reached");
        estimateTracked.current = true;
      }
      setDir(to > step ? 1 : -1);
      setError(null);
      setStep(Math.max(0, Math.min(TOTAL, to)));
    },
    [a, step, today],
  );

  const next = useCallback(() => {
    const e = validate(step, a, today);
    if (e) return setError(e);
    go(step + 1);
  }, [a, go, step, today]);

  const choose = useCallback(
    <K extends "kind" | "hours">(k: K, v: Answers[K]) => {
      set(k, v);
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => go(step + 1), 380);
    },
    [go, step],
  );

  // Typeform-style keys: letters pick an option, Enter moves on.
  const keyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyRef.current = (e) => {
    const t = e.target as HTMLElement;
    if (t.tagName === "INPUT" || e.metaKey || e.ctrlKey || e.altKey) return;
    const i = LETTERS.indexOf(e.key.toUpperCase());
    if (step === 0 && i >= 0 && i < QUOTE_EVENTS.length) choose("kind", QUOTE_EVENTS[i]!.id);
    else if (step === 3 && i >= 0 && i < HOUR_OPTIONS.length) choose("hours", HOUR_OPTIONS[i]!);
    else if (e.key === "Enter" && step < TOTAL && t.tagName !== "BUTTON" && t.tagName !== "A")
      next();
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    next();
  };

  const done = step === TOTAL;
  // Furthest step the visitor may jump to: every step before it must be answered.
  let reachable = 0;
  while (reachable < TOTAL && !validate(reachable, a, today)) reachable++;

  return (
    <div className="relative flex min-h-[100svh] flex-col px-6 pb-28 pt-24 md:px-12 md:pt-28">
      <Stepper step={step} reachable={reachable} a={a} onGo={go} />

      <div className="mx-auto mt-10 flex w-full max-w-[1200px] flex-1 items-center">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, y: 70 * dir, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -70 * dir, filter: "blur(8px)" }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className={`w-full ${done ? "" : "max-w-3xl"}`}
          >
            {step === 0 && (
              <form onSubmit={submit}>
                <QuestionHead
                  n={1}
                  title="What kind of event are we shooting?"
                  hint="Pick one — or press A, B, C or D."
                />
                <div className="grid max-w-xl gap-3">
                  {QUOTE_EVENTS.map((ev, i) => (
                    <Choice
                      key={ev.id}
                      letter={LETTERS[i]!}
                      title={ev.label}
                      hint={ev.hint}
                      on={a.kind === ev.id}
                      onClick={() => choose("kind", ev.id)}
                    />
                  ))}
                </div>
                <OkRow error={error} />
              </form>
            )}

            {step === 1 && (
              <form onSubmit={submit}>
                <QuestionHead
                  n={2}
                  title={`When is the ${label(a.kind).toLowerCase() || "event"}?`}
                  hint="A rough date works — we'll check availability."
                />
                <DateField value={a.date} min={today} onChange={(v) => set("date", v)} />
                {a.date && <p className="hud mt-4 text-accent">{prettyDate(a.date)}</p>}
                <OkRow error={error} />
              </form>
            )}

            {step === 2 && (
              <form onSubmit={submit}>
                <QuestionHead
                  n={3}
                  title="Where's it happening?"
                  hint="Venue name, city — whatever you know so far."
                />
                <input
                  autoFocus
                  type="text"
                  aria-label="Event location"
                  maxLength={120}
                  placeholder="Type your answer here…"
                  value={a.location}
                  onChange={(e) => set("location", e.target.value)}
                  className={bigInput}
                />
                <div className="mt-5 flex flex-wrap gap-2">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => set("location", c)}
                      className="hud rounded-full border border-foreground/20 px-3 py-1.5 text-foreground/70 transition-colors hover:border-accent hover:text-accent"
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <OkRow error={error} />
              </form>
            )}

            {step === 3 && (
              <form onSubmit={submit}>
                <QuestionHead
                  n={4}
                  title="How many hours do you need us?"
                  hint="Most parties book 3–4. Press A–F to pick."
                />
                <div className="grid max-w-xl grid-cols-2 gap-3 sm:grid-cols-3">
                  {HOUR_OPTIONS.map((h, i) => (
                    <Choice
                      key={h}
                      letter={LETTERS[i]!}
                      title={`${h} hours`}
                      on={a.hours === h}
                      onClick={() => choose("hours", h)}
                    />
                  ))}
                </div>
                <OkRow error={error} />
              </form>
            )}

            {step === 4 && (
              <form onSubmit={submit}>
                <QuestionHead
                  n={5}
                  title="Last one — how do we reach you?"
                  hint="We'll send your quote here. No spam, ever."
                />
                <div className="grid gap-8">
                  <input
                    autoFocus
                    type="text"
                    aria-label="Your name"
                    autoComplete="name"
                    maxLength={100}
                    placeholder="Your name"
                    value={a.name}
                    onChange={(e) => set("name", e.target.value)}
                    className={bigInput}
                  />
                  <div className="grid gap-8 md:grid-cols-2">
                    <input
                      type="email"
                      aria-label="Email"
                      autoComplete="email"
                      maxLength={255}
                      placeholder="you@email.com"
                      value={a.email}
                      onChange={(e) => set("email", e.target.value)}
                      className={`${bigInput} md:text-3xl`}
                    />
                    <input
                      type="tel"
                      aria-label="Phone (optional)"
                      autoComplete="tel"
                      maxLength={30}
                      placeholder="Phone (optional)"
                      value={a.phone}
                      onChange={(e) => set("phone", e.target.value)}
                      className={`${bigInput} md:text-3xl`}
                    />
                  </div>
                </div>
                <OkRow error={error} last />
              </form>
            )}

            {done && (
              <Estimate
                a={a}
                onEdit={() => go(0)}
                onReset={() => {
                  estimateTracked.current = false;
                  setA(EMPTY);
                  go(0);
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* flash when the estimate develops */}
      <AnimatePresence>
        {done && (
          <motion.div
            key="flash"
            className="pointer-events-none fixed inset-0 z-50 bg-flash"
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>

      {/* up / down, like Typeform */}
      {!done && (
        <div className="fixed bottom-6 right-6 z-30 flex overflow-hidden rounded-md shadow-print">
          <button
            type="button"
            aria-label="Previous question"
            disabled={step === 0}
            onClick={() => go(step - 1)}
            className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground transition-opacity hover:bg-primary/90 disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
          <span className="w-px bg-primary-foreground/25" />
          <button
            type="button"
            aria-label="Next question"
            onClick={next}
            className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground transition-opacity hover:bg-primary/90"
          >
            <ArrowDown className="size-4" />
          </button>
        </div>
      )}
    </div>
  );
}
