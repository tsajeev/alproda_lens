import { Link } from "@tanstack/react-router";
import { NAV, STUDIO_NAME } from "@/lib/site";
import { ApertureMark } from "./ApertureMark";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border px-8 pb-16 pt-24 md:px-12">
      <div className="mx-auto max-w-[1500px]">
        <div className="grid gap-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <p className="hud text-muted-foreground">End of roll</p>
            <Link to="/contact" className="group mt-4 block">
              <span className="font-display text-6xl leading-[0.9] md:text-8xl">
                Save your date
                <span className="ml-3 inline-block text-primary transition-transform duration-500 group-hover:translate-x-3">→</span>
              </span>
            </Link>
          </div>
          <div>
            <p className="hud mb-4 text-muted-foreground">Index</p>
            <ul className="space-y-2">
              {NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="transition-colors hover:text-accent">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="hud mb-4 text-muted-foreground">Say hello</p>
            <ul className="space-y-2">
              <li>hello@halideandco.com</li>
              <li>@halideandco</li>
              <li className="text-muted-foreground">Vancouver, BC & beyond</li>
            </ul>
          </div>
        </div>
        <div className="mt-20 flex items-center justify-between border-t border-border pt-6">
          <span className="flex items-center gap-2 text-primary">
            <ApertureMark className="h-4 w-4" />
            <span className="hud text-muted-foreground">{STUDIO_NAME} — Event photography</span>
          </span>
          <span className="hud text-muted-foreground">© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  );
}
