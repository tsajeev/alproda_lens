import { createFileRoute, Link } from "@tanstack/react-router";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, useState } from "react";
import { ChevronsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal, SplitWords } from "@/components/site/Reveal";
import privateBirthday from "@/assets/private-birthday.jpg";
import walnutBooth from "@/assets/story-walnut-booth.jpg";
import prints from "@/assets/story-prints.jpg";
import universityGroup from "@/assets/university-group.jpg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "Our Story — ALPRODA Event Photography" },
      {
        name: "description",
        content:
          "We believe in the photo you keep. The story of ALPRODA — handcrafted walnut photobooths for Toronto and the GTA.",
      },
      { property: "og:title", content: "Our Story — ALPRODA" },
      {
        property: "og:description",
        content:
          "Turning moments into memories — weddings, campuses, private celebrations and brands across Toronto and the GTA.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: About,
});

/** The story, told one frame at a time. Index 0 is the intro shown before the first focus pull. */
const CHAPTERS = [
  {
    frame: "00",
    kicker: "Our story",
    title: "We believe in the photo you keep.",
    body: "ALPRODA began with a simple idea: the best part of any celebration is the people in it — and they deserve better than a blurry phone photo.",
    lens: "50mm",
    f: "f/16",
    dist: "∞",
  },
  {
    frame: "01",
    kicker: "Create. Visualize. Share.",
    title: "Turning moments into memories.",
    body: "We started ALPRODA to bring people together. There’s something about stepping in front of a camera with friends — the countdown, the laughter, the strip that drops into your hand — that makes a night feel complete.",
    lens: "35mm",
    f: "f/2.8",
    dist: "1.2m",
  },
  {
    frame: "02",
    kicker: "Handcrafted",
    title: "A booth we’d put in any room.",
    body: "So we built a booth we’d be proud to put in any room: handcrafted in walnut, fitted with professional camera and lighting gear, and run by people who genuinely love events.",
    lens: "50mm",
    f: "f/2.0",
    dist: "0.8m",
  },
  {
    frame: "03",
    kicker: "Every print, every guest",
    title: "Designed for the occasion.",
    body: "Every print is designed for the occasion. Every guest is welcomed like they matter, because they do.",
    lens: "85mm",
    f: "f/1.4",
    dist: "0.5m",
  },
  {
    frame: "04",
    kicker: "Today",
    title: "Toronto & the GTA.",
    body: "Today we bring that experience to weddings, campuses, private celebrations and brands across Toronto and the GTA — and we still get excited every time the first strip prints.",
    lens: "24mm",
    f: "f/4.0",
    dist: "∞",
  },
];
const IMAGES = [privateBirthday, walnutBooth, prints, universityGroup];
const STORY_END = 0.84;
const SEG = STORY_END / CHAPTERS.length;

function useChapterRange(i: number) {
  // Image i belongs to chapter i+1; the first image also sits (blurred) behind the intro.
  const a = i === 0 ? 0 : (i + 1) * SEG;
  const b = (i + 2) * SEG;
  return { a, b, L: b - a };
}

function LensImage({
  src,
  i,
  p,
}: {
  src: string;
  i: number;
  p: MotionValue<number>;
}) {
  const { a, b, L } = useChapterRange(i);
  const last = i === IMAGES.length - 1;
  const opacity = useTransform(
    p,
    i === 0
      ? [0, b - 0.02, b]
      : last
        ? [a - 0.02, a]
        : [a - 0.02, a, b - 0.02, b],
    i === 0 ? [1, 1, 0] : last ? [0, 1] : [0, 1, 1, 0]
  );
  const focusIn = i === 0 ? a + L * 0.22 : a + L * 0.28;
  const blur = useTransform(
    p,
    last ? [a, focusIn] : [a, focusIn, b - L * 0.12, b],
    last ? [18, 0] : [i === 0 ? 22 : 18, 0, 0, 12]
  );
  const filter = useTransform(blur, (v) => `blur(${v}px)`);
  const scale = useTransform(p, [a, b], [1.18, 1.02]);
  return (
    <motion.img
      src={src}
      alt=""
      loading={i === 0 ? "eager" : "lazy"}
      style={{ opacity, filter, scale }}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

function ChapterText({ i, p }: { i: number; p: MotionValue<number> }) {
  const s = i * SEG;
  const e = (i + 1) * SEG;
  const input =
    i === 0 ? [0, e - SEG * 0.25, e] : [s, s + SEG * 0.25, e - SEG * 0.25, e];
  const opacity = useTransform(p, input, i === 0 ? [1, 1, 0] : [0, 1, 1, 0]);
  const y = useTransform(p, input, i === 0 ? [0, 0, -40] : [40, 0, 0, -40]);
  const filter = useTransform(
    p,
    input,
    i === 0
      ? ["blur(0px)", "blur(0px)", "blur(6px)"]
      : ["blur(6px)", "blur(0px)", "blur(0px)", "blur(6px)"]
  );
  const c = CHAPTERS[i]!;
  return (
    <motion.div
      style={{ opacity, y, filter }}
      className="absolute inset-x-0 top-1/2 -translate-y-1/2"
    >
      <p className="hud mb-4 text-primary">
        Frame {c.frame} — {c.kicker}
      </p>
      <h2 className="font-display text-4xl leading-[0.95] md:text-6xl xl:text-7xl">
        {c.title}
      </h2>
      <p className="mt-6 max-w-md text-lg leading-relaxed text-foreground/80">
        {c.body}
      </p>
    </motion.div>
  );
}

function RingText({
  items,
  radius,
  className,
}: {
  items: string[];
  radius: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="-100 -100 200 200"
      className={`absolute inset-0 h-full w-full ${className ?? ""}`}
      aria-hidden
    >
      {items.map((t, i) => {
        const angle = (i / items.length) * 360;
        return (
          <g key={i} transform={`rotate(${angle})`}>
            <text
              y={-radius}
              textAnchor="middle"
              className="fill-current font-mono"
              fontSize="5.2"
            >
              {t}
            </text>
            <line
              y1={-radius + 2.5}
              y2={-radius + 5}
              className="stroke-current"
              strokeWidth="0.5"
            />
          </g>
        );
      })}
    </svg>
  );
}

function LensStory() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const p = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    mass: 0.25,
  });
  const [chapter, setChapter] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) =>
    setChapter(Math.min(CHAPTERS.length - 1, Math.floor(v / SEG)))
  );

  const focusRing = useTransform(p, [0, 1], [0, 540]);
  const apertureRing = useTransform(p, [0, 1], [0, -320]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.035], [1, 0]);
  const lensScale = useTransform(p, [STORY_END, 1], [1, 4.2]);
  const ringsOpacity = useTransform(p, [STORY_END, STORY_END + 0.06], [1, 0]);
  const textOpacity = useTransform(
    p,
    [STORY_END - 0.01, STORY_END + 0.04],
    [1, 0]
  );
  const finaleOpacity = useTransform(p, [0.93, 1], [0, 1]);
  const finaleY = useTransform(p, [0.93, 1], [30, 0]);
  const progressW = useTransform(p, [0, STORY_END], ["0%", "100%"]);
  const c = CHAPTERS[chapter]!;

  return (
    <section ref={ref} className="relative h-[480vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="mx-auto grid h-full max-w-[1500px] grid-rows-[auto_1fr] items-center gap-6 px-8 pt-24 md:grid-cols-[1.1fr_1fr] md:grid-rows-1 md:gap-16 md:px-12 md:pt-0">
          {/* The lens */}
          <motion.div
            style={{ scale: lensScale }}
            className="relative z-10 mx-auto aspect-square w-[min(68vw,42vh)] md:w-[min(46vw,76vh)]"
          >
            {/* knurled grip */}
            <motion.div
              style={{ rotate: focusRing, opacity: ringsOpacity }}
              className="absolute -inset-[9%] rounded-full knurl shadow-print"
            />
            {/* focus distance ring */}
            <motion.div
              style={{ rotate: focusRing, opacity: ringsOpacity }}
              className="absolute -inset-[5%] rounded-full bg-card text-foreground/70"
            >
              <RingText
                items={[
                  "0.45",
                  "0.6",
                  "0.8",
                  "1",
                  "1.5",
                  "2",
                  "3",
                  "5",
                  "10",
                  "∞",
                  "ft",
                  "m",
                ]}
                radius={92}
              />
            </motion.div>
            {/* aperture ring */}
            <motion.div
              style={{ rotate: apertureRing, opacity: ringsOpacity }}
              className="absolute -inset-[0.5%] rounded-full bg-ink text-accent"
            >
              <RingText
                items={["1.4", "2", "2.8", "4", "5.6", "8", "11", "16", "22"]}
                radius={93}
              />
            </motion.div>
            {/* glass */}
            <div className="absolute inset-[6%] overflow-hidden rounded-full bg-ink ring-1 ring-foreground/20">
              {IMAGES.map((src, i) => (
                <LensImage key={src} src={src} i={i} p={p} />
              ))}
              <div className="absolute inset-0 rounded-full lens-glass" />
              {/* center focus marks */}
              <motion.div
                style={{ opacity: ringsOpacity }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <span className="h-[18%] w-[18%] rounded-full border border-foreground/40" />
                <span className="absolute h-px w-[8%] bg-accent" />
                <span className="absolute h-[8%] w-px bg-accent" />
              </motion.div>
            </div>
          </motion.div>

          {/* Story text */}
          <motion.div
            style={{ opacity: textOpacity }}
            className="relative h-[40vh] md:h-[60vh]"
          >
            {CHAPTERS.map((_, i) => (
              <ChapterText key={i} i={i} p={p} />
            ))}
          </motion.div>
        </div>

        {/* Scroll hint — fades away as soon as the visitor starts scrolling */}
        <motion.div
          style={{ opacity: hintOpacity }}
          className="pointer-events-none absolute inset-x-0 bottom-20 z-30 flex justify-center"
        >
          <div className="flex items-center gap-2 rounded-full bg-background/50 px-3 py-1 text-foreground/60 backdrop-blur-sm">
            <motion.span
              animate={{ y: [0, 3, 0] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            >
              <ChevronsDown className="size-3 text-accent/80" />
            </motion.span>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
              Scroll to focus
            </span>
          </div>
        </motion.div>

        {/* Lens readouts */}
        <motion.div
          style={{ opacity: textOpacity }}
          className="hud absolute left-8 top-24 hidden flex-col gap-1 text-foreground/70 md:left-12 md:flex"
        >
          <span>
            Lens · <span className="text-foreground">{c.lens}</span>
          </span>
          <span>
            Aperture · <span className="text-accent">{c.f}</span>
          </span>
          <span>
            Focus · <span className="text-foreground">{c.dist}</span>
          </span>
        </motion.div>
        <motion.div
          style={{ opacity: textOpacity }}
          className="absolute bottom-12 left-8 right-8 md:left-12 md:right-12"
        >
          <div className="hud mb-2 flex justify-between text-foreground/60">
            <span>Our story</span>
            <span>
              {String(chapter).padStart(2, "0")} /{" "}
              {String(CHAPTERS.length - 1).padStart(2, "0")}
            </span>
          </div>
          <div className="h-px w-full bg-foreground/20">
            <motion.div
              style={{ width: progressW }}
              className="h-px bg-primary"
            />
          </div>
        </motion.div>

        {/* Finale, revealed when the lens opens up */}
        <motion.div
          style={{ opacity: finaleOpacity, y: finaleY }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-8 text-center"
        >
          <div className="absolute inset-0 bg-ink/50" />
          <p className="hud relative mb-6 text-accent">Frame 05 — yours</p>
          <h2 className="font-display relative text-[clamp(3rem,9vw,8.5rem)] leading-[0.9]">
            Now, let's make <span className="italic text-primary">yours.</span>
          </h2>
        </motion.div>
      </div>
    </section>
  );
}

function Beliefs() {
  const items = [
    {
      t: "Be a guest, not a spectator.",
      d: "We blend in, dress for the room and earn trust fast — the best frames come from people who forget we're there.",
    },
    {
      t: "Light first.",
      d: "Candlelight, stage spots or a dark dance floor: we read the light before we lift the camera.",
    },
    {
      t: "Prints matter.",
      d: "Every package includes something you can hold. Phones break; paper lasts generations.",
    },
  ];
  return (
    <section className="mx-auto max-w-[1500px] px-8 py-32 md:px-12">
      <p className="hud mb-4 text-primary">What we believe</p>
      <h2 className="font-display mb-16 max-w-3xl text-5xl leading-none md:text-7xl">
        <SplitWords text="Three rules we never break." />
      </h2>
      <div className="grid gap-10 md:grid-cols-3">
        {items.map((it, i) => (
          <Reveal
            key={it.t}
            delay={i * 0.12}
            className="border-t border-border pt-6"
          >
            <span className="hud text-accent">Rule 0{i + 1}</span>
            <h3 className="font-display mt-6 text-4xl">{it.t}</h3>
            <p className="mt-4 text-muted-foreground">{it.d}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-24 flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <p className="font-display max-w-2xl text-3xl md:text-4xl">
          Tell us about your event — we'll tell you how we'd shoot it.
        </p>
        <Button asChild variant="shutter" size="xl">
          <Link to="/contact">Start a conversation</Link>
        </Button>
      </Reveal>
    </section>
  );
}

function About() {
  return (
    <>
      <LensStory />
      <Beliefs />
    </>
  );
}
