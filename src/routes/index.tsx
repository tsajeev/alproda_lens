import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Reveal, SplitWords } from "@/components/site/Reveal";
import { EVENTS, PORTFOLIO } from "@/lib/site";
import hero from "@/assets/wedding.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Halide & Co. — Event Photography for Weddings, Corporate & Club Nights" },
      {
        name: "description",
        content:
          "Cinematic event photography for weddings, corporate events, university club nights and private celebrations. Step into our photobooth.",
      },
      { property: "og:title", content: "Halide & Co. — Event Photography" },
      {
        property: "og:description",
        content: "Weddings, corporate events, university clubs and private parties — photographed like they deserve to be remembered.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const EASE = [0.22, 1, 0.36, 1] as const;

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "-40%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);

  return (
    <section ref={ref} className="relative h-[100svh] min-h-[640px] overflow-hidden">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <motion.img
          src={hero}
          alt="Couple silhouetted kissing under string lights at dusk"
          width={1600}
          height={1072}
          className="h-full w-full object-cover"
          initial={{ filter: "blur(24px) brightness(2.4) contrast(0.6) saturate(0)" }}
          animate={{ filter: "blur(0px) brightness(1) contrast(1) saturate(1)" }}
          transition={{ duration: 2.6, delay: 0.6, ease: EASE }}
        />
      </motion.div>
      <div className="absolute inset-0 bg-vignette" />
      <div className="absolute inset-0 bg-fade-up" />

      {/* center focus point */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2"
        initial={{ scale: 2.4, opacity: 0 }}
        animate={{ scale: [2.4, 1, 1], opacity: [0, 1, 0] }}
        transition={{ duration: 2.4, delay: 1, times: [0, 0.45, 1] }}
      >
        <span className="absolute inset-0 border border-accent" />
        <span className="hud absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-accent">AF·LOCK</span>
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto flex h-full max-w-[1500px] flex-col justify-end px-8 pb-24 md:px-12 md:pb-28">
        <motion.p
          className="hud mb-6 text-accent"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
        >
          ● Event photography — Vancouver & beyond
        </motion.p>
        <h1 className="font-display max-w-5xl text-[clamp(3.5rem,10vw,10rem)] leading-[0.88]">
          <SplitWords text="Moments," animateOnMount delay={1.4} />
          <br />
          <SplitWords text="developed." animateOnMount delay={1.6} className="italic text-primary" />
        </h1>
        <motion.div
          className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.1, duration: 0.8 }}
        >
          <p className="max-w-md text-lg text-foreground/80">
            Weddings, corporate events, university club nights and private parties — photographed like they deserve
            to be remembered.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="shutter" size="xl">
              <Link to="/contact">Book a date</Link>
            </Button>
            <Button asChild variant="film" size="xl">
              <Link to="/photobooth">Try the photobooth</Link>
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

function Marquee() {
  const items = ["Weddings", "Corporate", "University Clubs", "Private Events"];
  const row = [...items, ...items, ...items, ...items];
  return (
    <section className="overflow-hidden border-y border-border py-8" aria-label="Event types">
      <div className="flex w-max animate-marquee gap-12">
        {row.map((t, i) => (
          <span key={i} className={`font-display whitespace-nowrap text-6xl md:text-8xl ${i % 2 ? "text-outline" : ""}`}>
            {t} <span className="text-primary">✦</span>
          </span>
        ))}
      </div>
    </section>
  );
}

function EventPanels() {
  const [active, setActive] = useState(0);
  return (
    <section className="mx-auto max-w-[1500px] px-8 py-32 md:px-12">
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="hud mb-4 text-primary">What we shoot</p>
          <h2 className="font-display text-5xl leading-none md:text-7xl">
            <SplitWords text="Four kinds of rooms." />
          </h2>
        </div>
        <p className="max-w-sm text-muted-foreground">Hover a frame to pull it into focus. Each room has its own light, its own pace, and its own story.</p>
      </div>

      <div className="flex h-[640px] flex-col gap-3 md:h-[560px] md:flex-row">
        {EVENTS.map((e, i) => {
          const isActive = active === i;
          return (
            <motion.div
              key={e.id}
              layout
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className="relative cursor-pointer overflow-hidden rounded-md"
              animate={{ flexGrow: isActive ? 5 : 1 }}
              transition={{ duration: 0.8, ease: EASE }}
              style={{ flexBasis: 0 }}
            >
              <motion.img
                src={e.image}
                alt={e.title}
                loading="lazy"
                width={1600}
                height={1072}
                className="absolute inset-0 h-full w-full object-cover"
                animate={{ filter: isActive ? "blur(0px) grayscale(0)" : "blur(4px) grayscale(0.9)", scale: isActive ? 1 : 1.15 }}
                transition={{ duration: 0.8, ease: EASE }}
              />
              <div className="absolute inset-0 bg-fade-up" />
              <div className="relative flex h-full flex-col justify-between p-6">
                <span className="hud text-accent">{e.index}</span>
                <div>
                  <h3 className={`font-display leading-none transition-all duration-700 ${isActive ? "text-5xl md:text-6xl" : "text-3xl md:[writing-mode:vertical-rl] md:rotate-180"}`}>
                    {e.title}
                  </h3>
                  <motion.div
                    initial={false}
                    animate={{ opacity: isActive ? 1 : 0, height: isActive ? "auto" : 0 }}
                    transition={{ duration: 0.5, delay: isActive ? 0.3 : 0 }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 max-w-md text-foreground/80">{e.description}</p>
                    <Link to="/services" hash={e.id} className="hud mt-4 inline-block text-accent hover:underline">
                      See coverage →
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

function ContactSheet() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["5%", "-70%"]);
  const frames = [...PORTFOLIO, ...PORTFOLIO.slice(0, 3)];

  return (
    <section ref={ref} className="relative h-[300vh]">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div className="mx-auto mb-10 w-full max-w-[1500px] px-8 md:px-12">
          <p className="hud mb-3 text-primary">Contact sheet · Roll 07</p>
          <h2 className="font-display text-5xl md:text-7xl">Recent frames</h2>
        </div>
        <motion.div style={{ x }} className="flex w-max flex-col bg-ink py-3 shadow-print">
          <div className="sprocket h-4 w-full bg-muted-foreground/30" />
          <div className="flex gap-3 px-3 py-3">
            {frames.map((f, i) => (
              <figure key={i} className="group relative h-[42vh] w-[56vh] shrink-0 overflow-hidden">
                <img src={f.src} alt={f.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <figcaption className="hud absolute bottom-2 left-2 text-accent opacity-0 transition-opacity group-hover:opacity-100">
                  {f.title}
                </figcaption>
                <span className="hud absolute -bottom-0 right-2 text-accent/80">{String(i + 12).padStart(2, "0")}A</span>
              </figure>
            ))}
          </div>
          <div className="sprocket h-4 w-full bg-muted-foreground/30" />
        </motion.div>
        <div className="mx-auto mt-10 w-full max-w-[1500px] px-8 md:px-12">
          <Link to="/portfolio" className="hud text-accent hover:underline">
            View full portfolio →
          </Link>
        </div>
      </div>
    </section>
  );
}

function Process() {
  const steps = [
    { k: "Load", d: "A call to learn your people, your plan and the moments that matter most." },
    { k: "Focus", d: "Timelines, shot lists and a venue walk-through so nothing surprises us." },
    { k: "Expose", d: "We arrive early, stay late and shoot like guests — not spectators." },
    { k: "Develop", d: "Hand-edited galleries, delivered fast, with prints that outlive phones." },
  ];
  return (
    <section className="relative overflow-hidden px-8 py-32 md:px-12">
      <div className="absolute inset-0 bg-safelight" />
      <div className="relative mx-auto max-w-[1500px]">
        <p className="hud mb-4 text-primary">How it works</p>
        <h2 className="font-display mb-16 max-w-3xl text-5xl leading-none md:text-7xl">
          <SplitWords text="From first call to final print." />
        </h2>
        <div className="grid gap-px overflow-hidden rounded-md border border-border bg-border md:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.k} delay={i * 0.12} className="group bg-background p-8 transition-colors duration-500 hover:bg-card">
              <span className="hud text-accent">Step 0{i + 1}</span>
              <h3 className="font-display mt-10 text-5xl transition-colors group-hover:text-primary">{s.k}.</h3>
              <p className="mt-4 text-muted-foreground">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BoothTeaser() {
  return (
    <section className="mx-auto grid max-w-[1500px] items-center gap-16 px-8 py-32 md:grid-cols-2 md:px-12">
      <Reveal>
        <Link to="/photobooth" className="group relative mx-auto block aspect-[3/4] max-w-sm">
          <div className="absolute inset-0 rounded-t-[2rem] bg-card shadow-print" />
          <div className="absolute inset-x-6 top-6 flex h-12 items-center justify-center rounded-md bg-ink">
            <span className="font-display text-2xl text-accent">Photobooth</span>
          </div>
          <div className="absolute inset-x-6 bottom-6 top-24 overflow-hidden rounded-sm bg-ink">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="hud text-accent">Smile ✦</span>
            </div>
            <div className="curtain absolute inset-y-0 left-0 w-1/2 origin-left transition-transform duration-700 ease-out group-hover:scale-x-[0.3]" />
            <div className="curtain absolute inset-y-0 right-0 w-1/2 origin-right transition-transform duration-700 ease-out group-hover:scale-x-[0.3]" />
          </div>
          <span className="hud absolute -right-4 top-1/2 rotate-90 text-accent">Click to enter</span>
        </Link>
      </Reveal>
      <div>
        <p className="hud mb-4 text-primary">Interactive</p>
        <h2 className="font-display text-5xl leading-none md:text-7xl">
          <SplitWords text="Step into the booth." />
        </h2>
        <p className="mt-6 max-w-md text-lg text-muted-foreground">
          Pull back the curtain, strike four poses and walk away with a printed strip — right in your browser. The same
          booth we bring to weddings, galas and club nights.
        </p>
        <Button asChild variant="shutter" size="xl" className="mt-8">
          <Link to="/photobooth">Open the curtain</Link>
        </Button>
      </div>
    </section>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <EventPanels />
      <ContactSheet />
      <Process />
      <BoothTeaser />
    </>
  );
}
