import { cn } from "@/lib/utils"

const SPOKES = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12)

/** Drawn, because Windows shows the flag emoji as the letters "IN". */
export function IndiaFlag({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 90 60" aria-hidden="true" className={cn("inline-block h-2.5 w-[0.9375rem] rounded-[1.5px] ring-1 ring-foreground/15", className)}>
            <path fill="#ff671f" d="M0 0h90v20H0z" />
            <path fill="#fff" d="M0 20h90v20H0z" />
            <path fill="#046a38" d="M0 40h90v20H0z" />
            <g fill="none" stroke="#06038d">
                <circle cx="45" cy="30" r="8.2" strokeWidth="1.6" />
                <path strokeWidth=".7" d={SPOKES.map((a) => `M45 30l${(8 * Math.cos(a)).toFixed(2)} ${(8 * Math.sin(a)).toFixed(2)}`).join("")} />
            </g>
            <circle cx="45" cy="30" r="1.7" fill="#06038d" />
        </svg>
    )
}
