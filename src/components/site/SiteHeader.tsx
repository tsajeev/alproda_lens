import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ApertureMark } from "./ApertureMark";
import { Button } from "@/components/ui/button";
import { NAV, STUDIO_NAME } from "@/lib/site";

export function SiteHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-background/70 backdrop-blur-md" : "bg-transparent"
        }`}
      >
        <div className="mx-auto flex h-20 max-w-[1500px] items-center justify-between gap-6 px-8 md:px-12">
          <Link to="/" className="group flex shrink-0 items-center gap-3">
            <motion.span
              whileHover={{ rotate: 120 }}
              transition={{ type: "spring", stiffness: 120 }}
              className="text-primary"
            >
              <ApertureMark />
            </motion.span>
            <span className="font-display text-2xl leading-none">{STUDIO_NAME}</span>
          </Link>

          <nav className="hidden items-center gap-8 md:flex">
            {NAV.map((item) => {
              const active = pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`hud relative py-2 transition-colors ${active ? "text-foreground" : "text-foreground/60 hover:text-foreground"}`}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-dot"
                      className="absolute -bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-primary"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <div className="hidden md:block">
              <Button asChild variant="shutter" className="group px-6">
                <Link to="/contact">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground/90" />
                  Get a quote
                  <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </Link>
              </Button>
            </div>

            <button
              className="hud flex items-center gap-2 md:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-label="Menu"
            >
              {open ? "Close" : "Menu"}
              <span className="h-2 w-2 rounded-full bg-primary" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[45] flex flex-col justify-center bg-ink px-10 md:hidden"
            initial={{ clipPath: "circle(0% at 90% 5%)" }}
            animate={{ clipPath: "circle(150% at 90% 5%)" }}
            exit={{ clipPath: "circle(0% at 90% 5%)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {NAV.map((item, i) => (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 + i * 0.06 }}
              >
                <Link to={item.to} className="font-display block py-2 text-5xl">
                  <span className="hud mr-4 align-middle text-primary">0{i + 1}</span>
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 + NAV.length * 0.06 }}
              className="mt-10"
            >
              <Button asChild variant="shutter" size="xl">
                <Link to="/contact">Get a quote</Link>
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
