import { cn } from "@/lib/utils"

/** Seven rows per letter, one character per dot. */
const glyphs: Record<string, string[]> = {
    A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
    M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
    R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
    I: ["111", "010", "010", "010", "010", "010", "111"],
    T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
    E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
    S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
    H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
}

const rows = Array.from({ length: 7 }, (_, y) =>
    [..."AMRITESH"].map((letter) => glyphs[letter][y]).join("0")
)
export const MARK_COLS = rows[0].length
const cells = rows.flatMap((row, y) => [...row].map((on, x) => ({ x, y, on: on === "1" })))

/**
 * The wordmark as a 45 by 7 dot matrix, the same grid the banner dissolves
 * into. `panel` also draws the unlit dots, which the intro uses.
 */
export function DotMark({ className, panel = false }: { className?: string; panel?: boolean }) {
    const size = panel ? 0.84 : 1
    return (
        <svg
            viewBox={`0 0 ${MARK_COLS} 7`}
            aria-hidden="true"
            className={cn("block overflow-visible fill-current", className)}
            shapeRendering={panel ? undefined : "crispEdges"}
        >
            {panel && (
                <g data-panel opacity={0.1}>
                    {cells.map(({ x, y }) => (
                        <rect key={`${x}-${y}`} x={x} y={y} width={size} height={size} />
                    ))}
                </g>
            )}
            {cells
                .filter((cell) => cell.on)
                .map(({ x, y }) => (
                    <rect key={`${x}-${y}`} data-dot={x} x={x} y={y} width={size} height={size} />
                ))}
        </svg>
    )
}
