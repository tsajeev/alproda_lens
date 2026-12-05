import { createFileRoute } from "@tanstack/react-router";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { SplitWords } from "@/components/site/Reveal";
import { EVENTS, PORTFOLIO, type EventKind } from "@/lib/site";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfolio — ALPRODA Event Photography" },
      {
        name: "description",
        content:
          "Selected frames from weddings, corporate events, university club nights and private parties.",
      },
      { property: "og:title", content: "Portfolio — ALPRODA" },
      {
        property: "og:description",
        content: "Selected frames from weddings, galas, club nights and candlelit dinners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Portfolio,
});

type Filter = "all" | EventKind;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  ...EVENTS.map((e) => ({ id: e.id, label: e.title })),
];
const EASE = [0.22, 1, 0.36, 1] as const;

function Portfolio() {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);
  const items = PORTFOLIO.map((p, i) => ({ ...p, i })).filter(
    (p) => filter === "all" || p.kind === filter,
  );

  const step = useCallback(
    (dir: number) => {
      if (open === null) return;
      const pos = items.findIndex((x) => x.i === open);
      const next = items[(pos + dir + items.length) % items.length];
      if (next) setOpen(next.i);
    },
    [open, items],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  const current = open !== null ? PORTFOLIO[open] : null;

  return (
    <section className="mx-auto min-h-screen max-w-[1500px] px-8 pb-32 pt-40 md:px-12">
      <p className="hud mb-6 text-primary">Work</p>
      <h1 className="font-display text-[clamp(3.2rem,8vw,8rem)] leading-[0.9]">
        <SplitWords text="Selected" animateOnMount delay={0.9} />{" "}
        <SplitWords text="frames." animateOnMount delay={1.05} className="italic text-primary" />
      </h1>

      <LayoutGroup>
        <div className="mt-12 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`hud relative rounded-full px-5 py-3 transition-colors ${filter === f.id ? "text-primary-foreground" : "text-foreground/70 hover:text-foreground"}`}
            >
              {filter === f.id && (
                <motion.span
                  layoutId="filter-pill"
                  className="absolute inset-0 rounded-full bg-primary"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>

        <motion.div
          layout
          className="mt-12 grid auto-rows-[220px] grid-cols-2 gap-3 md:auto-rows-[260px] md:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {items.map((p) => (
              <motion.button
                key={p.i}
                layout
                layoutId={`photo-${p.i}`}
                onClick={() => setOpen(p.i)}
                initial={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                transition={{ duration: 0.6, ease: EASE }}
                className={`group relative overflow-hidden rounded-md text-left ${p.tall ? "row-span-2" : ""}`}
              >
                <img
                  src={p.src}
                  alt={p.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-fade-up opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-4 bottom-4 translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                  <p className="hud text-accent">{EVENTS.find((e) => e.id === p.kind)?.title}</p>
                  <p className="font-display text-2xl">{p.title}</p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>

        <AnimatePresence>
          {current && open !== null && (
            <motion.div
              className="fixed inset-0 z-[85] flex items-center justify-center bg-ink/95 p-6 md:p-16"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(null)}
              role="dialog"
              aria-label={current.title}
            >
              <motion.img
                layoutId={`photo-${open}`}
                src={current.src}
                alt={current.title}
                className="max-h-full max-w-full rounded-sm object-contain shadow-print"
                onClick={(e) => e.stopPropagation()}
              />
              <div className="hud absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center gap-6 text-foreground/80">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    step(-1);
                  }}
                  className="hover:text-accent"
                >
                  ← Prev
                </button>
                <span className="text-accent">{current.title}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    step(1);
                  }}
                  className="hover:text-accent"
                >
                  Next →
                </button>
              </div>
              <button
                className="hud absolute right-8 top-8 hover:text-accent"
                onClick={() => setOpen(null)}
              >
                Close ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </LayoutGroup>
    </section>
  );
}
