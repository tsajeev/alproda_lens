import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Reveal, SplitWords } from "@/components/site/Reveal";
import { STUDIO_NAME } from "@/lib/site";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Get a Quote — Halide & Co. Event Photography" },
      {
        name: "description",
        content:
          "Tell us about your wedding, corporate event, club night or private party and we'll send a quote with coverage options.",
      },
      { property: "og:title", content: "Get a Quote — Halide & Co." },
      {
        property: "og:description",
        content: "Weddings, corporate events, university clubs and private parties — tell us the date and we'll price it.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Quote,
});

const EMAIL = "hello@halideandco.com";

const KINDS = [
  { id: "weddings", label: "Wedding" },
  { id: "corporate", label: "Corporate" },
  { id: "university", label: "University club" },
  { id: "private", label: "Private event" },
];

const HOURS = ["2 hours", "4 hours", "6 hours", "8 hours", "Full day", "Not sure yet"];

type Form = {
  kind: string;
  date: string;
  city: string;
  hours: string;
  guests: string;
  name: string;
  email: string;
  notes: string;
};

const EMPTY: Form = {
  kind: "weddings",
  date: "",
  city: "",
  hours: "6 hours",
  guests: "",
  name: "",
  email: "",
  notes: "",
};

function mailto(f: Form) {
  const kind = KINDS.find((k) => k.id === f.kind)?.label ?? f.kind;
  const body = [
    `Event type: ${kind}`,
    `Date: ${f.date || "to be confirmed"}`,
    `City / venue: ${f.city || "tbd"}`,
    `Coverage: ${f.hours}`,
    `Guests: ${f.guests || "tbd"}`,
    `Name: ${f.name}`,
    `Email: ${f.email}`,
    "",
    "Notes:",
    f.notes || "—",
  ].join("\n");
  return `mailto:${EMAIL}?subject=${encodeURIComponent(`Quote request — ${kind}`)}&body=${encodeURIComponent(body)}`;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="hud mb-2 block text-ink/55">{label}</span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-sm border border-ink/25 bg-transparent px-3 py-2.5 text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-ink/70";

function Quote() {
  const [form, setForm] = useState<Form>(EMPTY);
  const [sent, setSent] = useState(false);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <div className="mx-auto max-w-[1500px] px-8 pb-32 pt-32 md:px-12 md:pt-44">
      <header className="max-w-4xl">
        <p className="hud mb-5 text-primary">● Say the word</p>
        <h1 className="font-display text-[clamp(3rem,9vw,9rem)] leading-[0.88]">
          <SplitWords text="Get a quote." animateOnMount />
        </h1>
        <p className="mt-7 max-w-xl text-lg text-muted-foreground">
          Fill in the frame you have in mind — the day, the room, the people. We reply with coverage options and a
          price, usually within one business day.
        </p>
      </header>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        {/* ---- The order form, printed on paper ---- */}
        <div className="relative">
          <div className="absolute -inset-x-3 -top-3 h-6 rounded-t-md bg-paper/25" aria-hidden />
          <div className="relative overflow-hidden rounded-md bg-paper text-paper-foreground shadow-print">
            <div className="flex items-center justify-between border-b border-ink/15 px-6 py-4">
              <span className="hud text-ink/60">Quote request — {STUDIO_NAME}</span>
              <span className="hud text-ink/40">Form 01</span>
            </div>

            <AnimatePresence mode="wait">
              {!sent ? (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.45 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSent(true);
                  }}
                  className="space-y-7 p-6 md:p-8"
                >
                  <div>
                    <span className="hud mb-3 block text-ink/55">What are we shooting?</span>
                    <div className="flex flex-wrap gap-2">
                      {KINDS.map((k) => {
                        const on = form.kind === k.id;
                        return (
                          <button
                            type="button"
                            key={k.id}
                            onClick={() => set("kind", k.id)}
                            aria-pressed={on}
                            className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                              on
                                ? "border-ink bg-ink text-paper"
                                : "border-ink/25 text-ink/75 hover:border-ink/60 hover:text-ink"
                            }`}
                          >
                            {k.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field label="Date">
                      <input
                        type="date"
                        value={form.date}
                        onChange={(e) => set("date", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="City / venue">
                      <input
                        type="text"
                        placeholder="Vancouver, BC"
                        value={form.city}
                        onChange={(e) => set("city", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Coverage">
                      <select
                        value={form.hours}
                        onChange={(e) => set("hours", e.target.value)}
                        className={inputCls}
                      >
                        {HOURS.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Guests (approx.)">
                      <input
                        type="number"
                        min={0}
                        placeholder="120"
                        value={form.guests}
                        onChange={(e) => set("guests", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  <div className="grid gap-6 sm:grid-cols-2">
                    <Field label="Your name">
                      <input
                        type="text"
                        required
                        placeholder="Jordan Rivera"
                        value={form.name}
                        onChange={(e) => set("name", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Email">
                      <input
                        type="email"
                        required
                        placeholder="you@email.com"
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        className={inputCls}
                      />
                    </Field>
                  </div>

                  <Field label="Anything we should know?">
                    <textarea
                      rows={4}
                      placeholder="Ceremony at 4pm, dinner after, want the last dance caught properly."
                      value={form.notes}
                      onChange={(e) => set("notes", e.target.value)}
                      className={`${inputCls} resize-none`}
                    />
                  </Field>

                  <div className="flex flex-wrap items-center gap-5">
                    <Button type="submit" variant="shutter" size="xl">
                      Send it
                    </Button>
                    <span className="hud text-ink/50">No deposit until we've talked.</span>
                  </div>
                </motion.form>
              ) : (
                <motion.div
                  key="done"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  className="p-6 md:p-8"
                >
                  <div className="relative h-40 overflow-hidden rounded-sm bg-ink">
                    <motion.div
                      className="absolute inset-x-10 top-0 h-3 bg-ink"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    />
                    <motion.div
                      className="absolute inset-x-14 top-4 bottom-4 rounded-sm bg-paper shadow-print"
                      initial={{ y: "120%" }}
                      animate={{ y: "0%" }}
                      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                    >
                      <div className="flex h-full flex-col justify-center px-6">
                        <span className="hud text-ink/50">In the tray</span>
                        <span className="font-display mt-1 text-3xl leading-none">
                          {KINDS.find((k) => k.id === form.kind)?.label}
                          {form.date ? ` · ${form.date}` : ""}
                        </span>
                      </div>
                    </motion.div>
                  </div>

                  <h2 className="font-display mt-8 text-4xl leading-none">
                    <SplitWords text="Your request is in the tray." animateOnMount />
                  </h2>
                  <p className="mt-4 max-w-md text-ink/70">
                    Here's the frame you sent us. Nothing leaves this page until you open it in your email app —
                    press the button below and it lands in your outbox addressed to us.
                  </p>

                  <dl className="mt-7 grid gap-x-8 gap-y-3 border-t border-ink/15 pt-6 text-sm sm:grid-cols-2">
                    {[
                      ["Event", KINDS.find((k) => k.id === form.kind)?.label ?? form.kind],
                      ["Date", form.date || "to be confirmed"],
                      ["City / venue", form.city || "tbd"],
                      ["Coverage", form.hours],
                      ["Guests", form.guests || "tbd"],
                      ["Contact", `${form.name} · ${form.email}`],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 border-b border-ink/10 pb-2">
                        <dt className="hud text-ink/50">{k}</dt>
                        <dd className="text-right text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-8 flex flex-wrap gap-3">
                    <Button asChild variant="shutter" size="xl">
                      <a href={mailto(form)}>Open in email</a>
                    </Button>
                    <Button variant="film" size="xl" onClick={() => setSent(false)}>
                      Edit request
                    </Button>
                    <Button
                      variant="ghost"
                      size="xl"
                      className="text-ink/70 hover:bg-ink/5 hover:text-ink"
                      onClick={() => {
                        setForm(EMPTY);
                        setSent(false);
                      }}
                    >
                      Start over
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* ---- What happens next ---- */}
        <div className="space-y-12">
          <Reveal>
            <p className="hud mb-5 text-primary">What happens next</p>
            <ol className="space-y-6">
              {[
                ["01", "We read the room", "We check the date, the venue and what actually matters to you that day."],
                ["02", "A quote, in writing", "Coverage hours, second shooter, prints and photobooth — itemised, no surprises."],
                ["03", "A short call", "Ten minutes to confirm the timeline and the shots you won't want to miss."],
              ].map(([n, t, d], i) => (
                <li key={n} className="flex gap-5 border-b border-border pb-6">
                  <span className="hud w-8 shrink-0 pt-1 text-accent">{n}</span>
                  <div>
                    <h3 className="font-display text-2xl">{t}</h3>
                    <p className="mt-1 text-muted-foreground">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="hud mb-4 text-muted-foreground">Say hello directly</p>
            <ul className="space-y-2">
              <li>
                <a href={`mailto:${EMAIL}`} className="transition-colors hover:text-accent">
                  {EMAIL}
                </a>
              </li>
              <li>@halideandco</li>
              <li className="text-muted-foreground">Vancouver, BC & beyond</li>
            </ul>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="rounded-md border border-border bg-card p-6">
              <p className="hud mb-3 text-accent">Good to know</p>
              <p className="text-sm text-muted-foreground">
                Peak season (May–September) books out 3–6 months ahead. Corporate and club nights we can usually
                cover on shorter notice.
              </p>
              <Link to="/photobooth" className="hud mt-5 inline-block text-primary transition-colors hover:text-accent">
                Try the photobooth →
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
