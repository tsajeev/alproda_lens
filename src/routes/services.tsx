import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Reveal, SplitWords } from "@/components/site/Reveal";
import { EVENTS } from "@/lib/site";

export const Route = createFileRoute("/services")({
  head: () => ({
    meta: [
      { title: "Events We Photograph — Weddings, Corporate, University Clubs & Private | ALPRODA" },
      {
        name: "description",
        content:
          "Coverage for weddings, corporate events, university club nights and private celebrations — plus photobooth rental and prints.",
      },
      { property: "og:title", content: "Events We Photograph — ALPRODA" },
      {
        property: "og:description",
        content:
          "Weddings, corporate events, university clubs and private celebrations. Every room has its own light.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Services,
});

const EASE = [0.76, 0, 0.24, 1] as const;

function EventBlock({ e, flip }: { e: (typeof EVENTS)[number]; flip: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const detailY = useTransform(scrollYProgress, [0, 1], ["30%", "-30%"]);

  return (
    <div id={e.id} ref={ref} className="scroll-mt-28 py-20 md:py-28">
      <div
        className={`grid items-center gap-12 md:grid-cols-2 md:gap-20 ${flip ? "md:[&>*:first-child]:order-2" : ""}`}
      >
        <div className="relative">
          <motion.div
            className="relative aspect-[4/3] overflow-hidden rounded-md"
            initial={{ clipPath: "inset(50% 50% 50% 50%)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true, margin: "-15% 0px" }}
            transition={{ duration: 1.2, ease: EASE }}
          >
            <motion.img
              style={{ y: imgY, scale: 1.2 }}
              src={e.image}
              alt={e.title}
              loading="lazy"
              width={1600}
              height={1072}
              className="h-full w-full object-cover"
            />
            <span className="hud absolute left-4 top-4 text-accent">● {e.index} / 04</span>
          </motion.div>
          <motion.div
            style={{ y: detailY }}
            className={`absolute -bottom-12 hidden w-40 overflow-hidden border-4 border-paper shadow-print md:block lg:w-48 ${flip ? "-left-8" : "-right-8"}`}
          >
            <img
              src={e.detail}
              alt=""
              loading="lazy"
              className="aspect-[4/5] w-full object-cover"
            />
          </motion.div>
        </div>

        <div>
          <Reveal>
            <p className="hud mb-4 text-primary">{e.short}</p>
            <h2 className="font-display text-6xl leading-none md:text-8xl">{e.title}</h2>
            <p className="font-display mt-4 text-3xl italic text-accent">{e.tagline}</p>
            <p className="mt-6 max-w-lg text-lg text-foreground/80">{e.description}</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-10 grid gap-8 sm:grid-cols-2">
            <div>
              <p className="hud mb-3 text-muted-foreground">Typical coverage</p>
              <ul className="space-y-2">
                {e.coverage.map((c) => (
                  <li key={c} className="flex gap-3">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="hud mb-3 text-muted-foreground">Perfect for</p>
              <div className="flex flex-wrap gap-2">
                {e.bestFor.map((b) => (
                  <span
                    key={b}
                    className="hud rounded-full border border-border px-3 py-1.5 text-foreground/80"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}

function Services() {
  const extras = [
    {
      t: "Photobooth rental",
      d: "Our vintage-style booth with instant prints, props and a custom strip design.",
    },
    {
      t: "Same-night sneak peeks",
      d: "A handful of edited frames delivered before the last guest leaves.",
    },
    { t: "Albums & prints", d: "Lay-flat albums, framed prints and keepsake boxes, made to last." },
  ];
  return (
    <>
      <section className="relative overflow-hidden px-8 pb-10 pt-40 md:px-12">
        <div className="absolute inset-0 bg-safelight" />
        <div className="relative mx-auto max-w-[1500px]">
          <p className="hud mb-6 text-primary">Events</p>
          <h1 className="font-display max-w-5xl text-[clamp(3.2rem,8vw,8rem)] leading-[0.9]">
            <SplitWords text="Every room has its own" animateOnMount delay={0.9} />{" "}
            <SplitWords text="light." animateOnMount delay={1.2} className="italic text-primary" />
          </h1>
          <div className="mt-12 flex flex-wrap gap-3">
            {EVENTS.map((e, i) => (
              <motion.a
                key={e.id}
                href={`#${e.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.08 }}
                className="hud rounded-full border border-border px-5 py-3 transition-colors hover:border-accent hover:text-accent"
              >
                {e.index} — {e.title}
              </motion.a>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1500px] px-8 md:px-12">
        {EVENTS.map((e, i) => (
          <EventBlock key={e.id} e={e} flip={i % 2 === 1} />
        ))}
      </section>

      <section className="mx-auto max-w-[1500px] px-8 py-32 md:px-12">
        <p className="hud mb-4 text-primary">Add to any event</p>
        <h2 className="font-display mb-14 text-5xl md:text-7xl">
          <SplitWords text="The extras." />
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {extras.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.1}>
              <motion.div
                whileHover={{ y: -8, rotate: i % 2 ? 1 : -1 }}
                className="h-full rounded-md bg-paper p-8 text-paper-foreground shadow-print"
              >
                <span className="hud opacity-60">Extra 0{i + 1}</span>
                <h3 className="font-display mt-10 text-4xl">{x.t}</h3>
                <p className="mt-3 opacity-80">{x.d}</p>
              </motion.div>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap gap-3">
          <Button asChild variant="shutter" size="xl">
            <Link to="/contact">Check your date</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
