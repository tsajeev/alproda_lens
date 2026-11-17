import { cn } from "@/lib/utils";

/** Six-blade aperture logo mark. */
export function ApertureMark({ className }: { className?: string }) {
  const blades = Array.from({ length: 6 });
  return (
    <svg viewBox="-12 -12 24 24" className={cn("h-6 w-6", className)} aria-hidden>
      <circle r="11" fill="none" stroke="currentColor" strokeWidth="1.2" />
      {blades.map((_, i) => (
        <line
          key={i}
          x1="0"
          y1="-4"
          x2="9.5"
          y2="-5.5"
          stroke="currentColor"
          strokeWidth="1.2"
          transform={`rotate(${i * 60})`}
        />
      ))}
    </svg>
  );
}
