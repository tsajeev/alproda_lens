import { AnimatePresence, motion } from "motion/react";
import { useRouterState } from "@tanstack/react-router";

const SIDES = 7;
const polygon = Array.from({ length: SIDES }, (_, i) => {
  const a = (i / SIDES) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a), Math.sin(a)] as const;
});
const points = polygon.map(([x, y]) => `${x},${y}`).join(" ");
// Blade edges: continue each polygon side outward so it reads as overlapping blades.
const bladeLines = polygon.map(([x, y], i) => {
  const [px, py] = polygon[(i + SIDES - 1) % SIDES]!;
  const dx = x - px;
  const dy = y - py;
  return { x1: x, y1: y, x2: x + dx * 6, y2: y + dy * 6 };
});

const EASE = [0.76, 0, 0.24, 1] as const;

/** Camera-iris reveal that plays each time the page changes. */
export function IrisTransition() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const id = `iris-${pathname.replace(/[^a-z0-9]/gi, "") || "home"}`;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        className="pointer-events-none fixed inset-0 z-[80]"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0, transitionEnd: { display: "none" } }}
        transition={{ delay: 0.95, duration: 0.25 }}
        aria-hidden
      >
        <svg className="h-full w-full" viewBox="-100 -100 200 200" preserveAspectRatio="xMidYMid slice">
          <defs>
            <mask id={id}>
              <rect x="-300" y="-300" width="600" height="600" fill="white" />
              <motion.polygon
                points={points}
                fill="black"
                initial={{ scale: 0.001, rotate: -70 }}
                animate={{ scale: 150, rotate: 0 }}
                transition={{ duration: 1.1, ease: EASE }}
              />
            </mask>
          </defs>
          <rect x="-300" y="-300" width="600" height="600" className="fill-ink" mask={`url(#${id})`} />
          <motion.g
            initial={{ scale: 0.001, rotate: -70 }}
            animate={{ scale: 150, rotate: 0 }}
            transition={{ duration: 1.1, ease: EASE }}
            className="stroke-primary/50"
          >
            {bladeLines.map((l, i) => (
              <line key={i} {...l} strokeWidth="1" vectorEffect="non-scaling-stroke" />
            ))}
          </motion.g>
        </svg>
      </motion.div>
    </AnimatePresence>
  );
}
