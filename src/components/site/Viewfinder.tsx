import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CAMERA_SETTINGS } from "@/lib/site";

function Corner({ className }: { className: string }) {
  return <span className={`absolute h-7 w-7 border-foreground/60 ${className}`} />;
}

/** Fixed camera viewfinder HUD framing every page. */
export function Viewfinder() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const settings = CAMERA_SETTINGS[pathname] ?? CAMERA_SETTINGS["/"]!;
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const meterX = useTransform(smooth, [0, 1], ["0%", "100%"]);
  const [frame, setFrame] = useState(1);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => scrollYProgress.on("change", (v) => setFrame(1 + Math.round(v * 35))), [scrollYProgress]);
  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const tc = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");

  return (
    <div className="pointer-events-none fixed inset-3 z-40 md:inset-5" aria-hidden>
      <Corner className="left-0 top-0 border-l border-t" />
      <Corner className="right-0 top-0 border-r border-t" />
      <Corner className="bottom-0 left-0 border-b border-l" />
      <Corner className="bottom-0 right-0 border-b border-r" />

      <div className="hud absolute bottom-3 left-4 hidden items-center gap-4 text-foreground/80 md:flex">
        <motion.span key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="flex gap-4">
          <span>{settings.lens}</span>
          <span className="text-accent">{settings.f}</span>
          <span>{settings.s}</span>
          <span>{settings.iso}</span>
        </motion.span>
      </div>

      <div className="hud absolute bottom-3 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-foreground/60 lg:flex">
        <span>-2</span>
        <span className="relative h-px w-40 bg-foreground/30">
          <motion.span style={{ left: meterX }} className="absolute -top-1.5 h-3 w-px bg-primary" />
          <span className="absolute -top-1 left-1/2 h-2 w-px bg-foreground/60" />
        </span>
        <span>+2</span>
      </div>

      <div className="hud absolute bottom-3 right-4 flex items-center gap-3 text-foreground/80">
        <span className="hidden sm:inline">FR {String(frame).padStart(2, "0")}/36</span>
        <span className="hidden sm:inline text-foreground/50">{tc}</span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-rec rounded-full bg-primary" /> REC
        </span>
      </div>
    </div>
  );
}
