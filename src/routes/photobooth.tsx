import { createFileRoute, Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Reveal, SplitWords } from "@/components/site/Reveal";
import { STUDIO_NAME } from "@/lib/site";
import wedding from "@/assets/wedding.jpg";
import corporate from "@/assets/corporate.jpg";
import university from "@/assets/university.jpg";
import privateParty from "@/assets/private.jpg";

export const Route = createFileRoute("/photobooth")({
  head: () => ({
    meta: [
      { title: "Photobooth — Halide & Co. Event Photography" },
      {
        name: "description",
        content:
          "Pull back the curtain, strike four poses and walk away with a printed strip — right in your browser.",
      },
      { property: "og:title", content: "Photobooth — Halide & Co." },
      {
        property: "og:description",
        content: "A clickable photobooth: countdown, four frames, one printed strip to download.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Photobooth,
});

type Phase = "closed" | "ready" | "countdown" | "shooting" | "developing" | "done";

const FILTERS = [
  { id: "classic", label: "Classic", css: "contrast(1.05) saturate(1.05)" },
  { id: "noir", label: "Noir", css: "grayscale(1) contrast(1.15) brightness(1.05)" },
  { id: "safelight", label: "Safelight", css: "sepia(0.45) saturate(1.45) hue-rotate(-12deg) contrast(1.1)" },
  { id: "daylight", label: "Daylight", css: "saturate(0.85) hue-rotate(14deg) brightness(1.06)" },
];

const FALLBACK = [wedding, corporate, university, privateParty];
const EASE = [0.76, 0, 0.24, 1] as const;

/** Draws `src` into the rect x,y,w,h so it fills it, cropped from the centre. */
function drawCover(
  ctx: CanvasRenderingContext2D,
  src: CanvasImageSource,
  sw: number,
  sh: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  if (!sw || !sh) return;
  const scale = Math.max(w / sw, h / sh);
  const dw = sw * scale;
  const dh = sh * scale;
  ctx.drawImage(src, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("frame failed to load"));
    im.src = src;
  });
}

function Photobooth() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [filterId, setFilterId] = useState("classic");
  const [count, setCount] = useState(3);
  const [frames, setFrames] = useState<string[]>([]);
  const [strip, setStrip] = useState<string | null>(null);
  const [noCamera, setNoCamera] = useState(false);
  const [flash, setFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const shotsRef = useRef<string[]>([]);
  const imgsRef = useRef<HTMLImageElement[]>([]);
  const timeoutsRef = useRef<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const filterRef = useRef("classic");

  filterRef.current = filterId;

  useEffect(() => {
    imgsRef.current = FALLBACK.map((src) => {
      const im = new Image();
      im.src = src;
      return im;
    });
    return () => {
      timeoutsRef.current.forEach((t) => window.clearTimeout(t));
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const css = FILTERS.find((f) => f.id === filterId)?.css ?? "";
  const busy = phase === "countdown" || phase === "shooting" || phase === "developing";

  async function openBooth() {
    setPhase("ready");
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = s;
      if (videoRef.current) {
        videoRef.current.srcObject = s;
        await videoRef.current.play().catch(() => undefined);
      }
    } catch {
      setNoCamera(true);
    }
  }

  /** One frame: mirrored so it matches what you see, with the look baked in. */
  function grab(): string | null {
    const W = 640;
    const H = 480;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#141110";
    ctx.fillRect(0, 0, W, H);
    ctx.filter = FILTERS.find((f) => f.id === filterRef.current)?.css ?? "";
    ctx.save();
    ctx.translate(W, 0);
    ctx.scale(-1, 1);

    const v = videoRef.current;
    if (v && v.videoWidth > 0) {
      drawCover(ctx, v, v.videoWidth, v.videoHeight, 0, 0, W, H);
    } else {
      const pool = imgsRef.current;
      const im = pool[shotsRef.current.length % Math.max(pool.length, 1)];
      if (im && im.naturalWidth) drawCover(ctx, im, im.naturalWidth, im.naturalHeight, 0, 0, W, H);
    }
    ctx.restore();
    ctx.filter = "none";
    return canvas.toDataURL("image/jpeg", 0.92);
  }

  /** Four frames, a countdown, then the strip is printed on canvas. */
  async function composeStrip(shots: string[]): Promise<string | null> {
    if (!shots.length) return null;
    try {
      const W = 660;
      const FH = 470;
      const PAD = 30;
      const GAP = 20;
      const FOOT = 150;
      const H = PAD * 2 + shots.length * FH + (shots.length - 1) * GAP + FOOT;

      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.fillStyle = "#141110";
      ctx.fillRect(0, 0, W, H);

      const imgs = await Promise.all(shots.map(load));
      imgs.forEach((im, i) => {
        const y = PAD + i * (FH + GAP);
        ctx.fillStyle = "#efe7d8";
        ctx.fillRect(PAD - 8, y - 8, W - (PAD - 8) * 2, FH + 16);
        ctx.save();
        ctx.beginPath();
        ctx.rect(PAD, y, W - PAD * 2, FH);
        ctx.clip();
        drawCover(ctx, im, im.naturalWidth, im.naturalHeight, PAD, y, W - PAD * 2, FH);
        ctx.restore();
      });

      ctx.fillStyle = "#efe7d8";
      ctx.textAlign = "center";
      ctx.font = "500 30px 'JetBrains Mono', ui-monospace, monospace";
      ctx.fillText(STUDIO_NAME.toUpperCase(), W / 2, H - FOOT + 66);
      ctx.font = "400 20px 'JetBrains Mono', ui-monospace, monospace";
      ctx.fillStyle = "rgba(239,231,216,0.55)";
      ctx.fillText(new Date().toLocaleDateString("en-CA"), W / 2, H - FOOT + 100);

      return canvas.toDataURL("image/png");
    } catch {
      return null;
    }
  }

  function shoot() {
    setPhase("shooting");
    for (let i = 0; i < 4; i++) {
      const t = window.setTimeout(() => {
        const shot = grab();
        if (shot) {
          shotsRef.current = [...shotsRef.current, shot];
          setFrames(shotsRef.current);
        }
        setFlash(true);
        const f = window.setTimeout(() => setFlash(false), 140);
        timeoutsRef.current.push(f);
      }, 700 + i * 1500);
      timeoutsRef.current.push(t);
    }

    const done = window.setTimeout(async () => {
      setPhase("developing");
      const url = await composeStrip(shotsRef.current);
      if (url) setStrip(url);
      setPhase("done");
    }, 700 + 4 * 1500 + 400);
    timeoutsRef.current.push(done);
  }

  function begin() {
    if (busy) return;
    shotsRef.current = [];
    setFrames([]);
    setStrip(null);
    setCount(3);
    setPhase("countdown");
    let n = 3;
    intervalRef.current = window.setInterval(() => {
      n -= 1;
      if (n > 0) {
        setCount(n);
        return;
      }
      if (intervalRef.current) window.clearInterval(intervalRef.current);
      intervalRef.current = null;
      shoot();
    }, 850);
  }

  return (
    <div className="mx-auto max-w-[1500px] px-8 pb-32 pt-32 md:px-12 md:pt-44">
      <header className="max-w-4xl">
        <p className="hud mb-5 text-primary">● Interactive — the booth</p>
        <h1 className="font-display text-[clamp(3rem,9vw,9rem)] leading-[0.88]">
          <SplitWords text="Step into" animateOnMount />
          <br />
          <SplitWords text="the booth." animateOnMount delay={0.14} className="italic text-primary" />
        </h1>
        <p className="mt-7 max-w-xl text-lg text-muted-foreground">
          Pull back the curtain, pick a look, strike four poses. Your strip prints below — download it and keep it.
          The same booth we bring to weddings, galas and club nights.
        </p>
      </header>

      <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1.35fr_1fr]">
        {/* ---------- The booth ---------- */}
        <div className="rounded-[2rem] border border-border bg-card p-5 shadow-print md:p-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <span className="hud text-accent">{STUDIO_NAME} ● Strip Co.</span>
            <span className="hud text-muted-foreground">4 frames</span>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-ink">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              aria-label="Camera viewfinder"
              className={`h-full w-full -scale-x-100 object-cover transition-opacity duration-700 ${
                noCamera ? "opacity-0" : "opacity-100"
              }`}
              style={{ filter: css }}
            />
            {noCamera && phase !== "closed" && (
              <img
                src={FALLBACK[frames.length % FALLBACK.length]}
                alt="Sample frame shown because the camera is unavailable"
                className="h-full w-full object-cover"
                style={{ filter: css }}
              />
            )}

            {/* focus brackets */}
            <div className="pointer-events-none absolute inset-6">
              <span className="absolute left-0 top-0 h-6 w-6 border-l border-t border-foreground/50" />
              <span className="absolute right-0 top-0 h-6 w-6 border-r border-t border-foreground/50" />
              <span className="absolute bottom-0 left-0 h-6 w-6 border-b border-l border-foreground/50" />
              <span className="absolute bottom-0 right-0 h-6 w-6 border-b border-r border-foreground/50" />
            </div>

            {/* countdown */}
            <AnimatePresence>
              {phase === "countdown" && (
                <motion.div
                  key={count}
                  initial={{ opacity: 0, scale: 2.2 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
                >
                  <span className="font-display text-[12rem] leading-none text-flash drop-shadow-[0_0_40px_rgba(0,0,0,0.8)]">
                    {count}
                  </span>
                  <span className="hud mt-2 text-accent">Hold still</span>
                </motion.div>
              )}
            </AnimatePresence>

            {phase === "shooting" && (
              <div className="pointer-events-none absolute inset-0 flex items-end justify-center pb-8">
                <span className="hud rounded-full bg-ink/70 px-4 py-2 text-foreground">
                  Frame {Math.min(frames.length + 1, 4)} of 4 — pose!
                </span>
              </div>
            )}

            {phase === "developing" && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-ink/70">
                <span className="hud animate-rec text-accent">Developing…</span>
              </div>
            )}

            {/* flash */}
            <motion.div
              className="pointer-events-none absolute inset-0 bg-flash"
              animate={{ opacity: flash ? 1 : 0 }}
              transition={{ duration: 0.12 }}
            />

            {/* curtains */}
            <motion.div
              className="curtain absolute inset-y-0 left-0 w-1/2 origin-left"
              animate={{ scaleX: phase === "closed" ? 1 : 0.03 }}
              transition={{ duration: 1.2, ease: EASE }}
            />
            <motion.div
              className="curtain absolute inset-y-0 right-0 w-1/2 origin-right"
              animate={{ scaleX: phase === "closed" ? 1 : 0.03 }}
              transition={{ duration: 1.2, ease: EASE }}
            />

            {phase === "closed" && (
              <button
                onClick={openBooth}
                aria-label="Open the curtain"
                className="group absolute inset-0 z-20 flex items-center justify-center"
              >
                <span className="font-display text-4xl text-paper transition-transform duration-500 group-hover:-translate-y-1 md:text-6xl">
                  Click to open
                </span>
              </button>
            )}
          </div>

          {/* controls */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            {phase === "closed" && (
              <Button variant="shutter" size="xl" onClick={openBooth}>
                Open the curtain
              </Button>
            )}
            {phase === "ready" && (
              <Button variant="shutter" size="xl" onClick={begin}>
                Start — 3 · 2 · 1
              </Button>
            )}
            {busy && (
              <Button variant="film" size="xl" disabled>
                {phase === "developing" ? "Developing…" : "Hold still…"}
              </Button>
            )}
            {phase === "done" && (
              <Button variant="shutter" size="xl" onClick={begin}>
                Shoot again
              </Button>
            )}
            <span className="hud ml-auto flex items-center gap-2 text-muted-foreground">
              {frames.length ? `${frames.length}/4 frames` : "no frames yet"}
            </span>
          </div>

          {/* looks */}
          <div className="mt-6 border-t border-border pt-5">
            <span className="hud mb-3 block text-muted-foreground">Pick a look</span>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => {
                const on = filterId === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setFilterId(f.id)}
                    aria-pressed={on}
                    disabled={busy}
                    className={`hud rounded-full border px-4 py-2 transition-colors disabled:opacity-40 ${
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border text-foreground/70 hover:border-accent hover:text-accent"
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
            {noCamera && (
              <p className="hud mt-4 text-accent">
                Camera blocked — we'll print the strip from sample frames instead.
              </p>
            )}
          </div>
        </div>

        {/* ---------- The print slot ---------- */}
        <div className="lg:sticky lg:top-28">
          <p className="hud mb-4 text-primary">Your strip</p>
          <div className="relative min-h-[520px] overflow-hidden rounded-md border border-border bg-ink p-6">
            <div className="absolute inset-x-8 top-0 h-3 bg-card" aria-hidden />
            {strip ? (
              <motion.div
                key={strip.slice(0, 24)}
                initial={{ y: "60%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                className="flex flex-col items-center"
              >
                <img
                  src={strip}
                  alt="Your four-frame photobooth strip"
                  className="w-full max-w-[300px] -rotate-1 rounded-sm shadow-print"
                />
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <Button asChild variant="paper" size="xl">
                    <a href={strip} download={`${STUDIO_NAME.toLowerCase().replace(/\W+/g, "-")}-strip.png`}>
                      Download strip
                    </a>
                  </Button>
                  <Button variant="film" size="xl" onClick={begin}>
                    Reshoot
                  </Button>
                </div>
              </motion.div>
            ) : (
              <div className="flex h-[520px] flex-col items-center justify-center text-center">
                <span className="font-display text-5xl text-foreground/25">Nothing printed yet</span>
                <span className="hud mt-4 max-w-[240px] text-muted-foreground">
                  {phase === "closed"
                    ? "Open the curtain to get started."
                    : busy
                      ? "Give it a second — the paper is still wet."
                      : "Press start and hold four poses."}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ---------- How it works ---------- */}
      <section className="mt-24 border-t border-border pt-16">
        <div className="grid gap-10 md:grid-cols-3">
          {[
            ["01", "Open the curtain", "Click the booth. We ask for camera access only while it's open."],
            ["02", "Strike four poses", "A 3-2-1 countdown, then four frames with a flash between each."],
            ["03", "Take your strip", "Download the printed strip, or shoot again with a different look."],
          ].map(([n, t, d], i) => (
            <Reveal key={n} delay={i * 0.08}>
              <p className="hud mb-3 text-accent">{n}</p>
              <h3 className="font-display text-3xl">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </Reveal>
          ))}
        </div>
        <Reveal delay={0.2} className="mt-14 flex flex-wrap items-center gap-4">
          <Button asChild variant="shutter" size="xl">
            <Link to="/contact">Book the real booth</Link>
          </Button>
          <span className="hud text-muted-foreground">
            Nothing is uploaded — every frame stays in your browser.
          </span>
        </Reveal>
      </section>
    </div>
  );
}
