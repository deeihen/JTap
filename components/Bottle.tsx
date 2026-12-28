import { useId } from "react";

// A PET bottle that fills from the bottom; used for the bin level and the simulator.
const shape = "M38 4h24a3 3 0 0 1 3 3v14h-3v12c0 9 22 18 22 40v14c0 5-4 7-4 12s4 7 4 12v14c0 5-4 7-4 12s4 7 4 12v30c0 11-7 17-18 17H34c-11 0-18-6-18-17v-30c0-5 4-7 4-12s-4-7-4-12v-14c0-5 4-7 4-12s-4-7-4-12V73c0-22 22-31 22-40V21h-3V7a3 3 0 0 1 3-3Z";

export function Bottle({ level = 100, className, label }: { level?: number; className?: string; label?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 100 200" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d={shape} className="shell-fill" />
      {/* The clip stays put while the liquid slides inside it. */}
      <clipPath id={id}><path d={shape} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect className="liquid" width="100" height="200" style={{ transform: `translateY(${200 - level * 1.96}px)` }} />
      </g>
      <rect x="35" y="3" width="30" height="16" rx="3" className="cap" />
    </svg>
  );
}
