"use client"

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Section } from "@/components/section"
import { shade, type Commit, type CommitsByDay, type Day } from "@/lib/commits"
import { site, socials } from "@/lib/site"
import { cn } from "@/lib/utils"

const DAY_MS = 86_400_000
const HEAT = ["bg-(--heat-0)", "bg-(--heat-1)", "bg-(--heat-2)", "bg-(--heat-3)", "bg-(--heat-4)"]
const SHOWN = 4
const CARD_WIDTH = 288
/** Height of the site header and a full card. */
const CARD_ROOM = 325

const utc = (date: string) => new Date(`${date}T00:00:00Z`)
const format = (date: string, options: Intl.DateTimeFormatOptions) => utc(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" })
const contributions = (count: number) => `${count === 0 ? "No" : count.toLocaleString("en-US")} ${count === 1 ? "contribution" : "contributions"}`

/**
 * 53 empty weeks, so the graph has its shape before it has its numbers. The dates
 * are never shown. They are fixed because the page is built long before it is read.
 */
const BLANK: Day[] = Array.from({ length: 371 }, (_, i) => ({
    date: new Date(Date.UTC(2023, 0, 1) + i * DAY_MS).toISOString().slice(0, 10),
    count: 0,
    level: 0,
}))

/** One month of commits at a time, each asked for once. */
function useCommits() {
    const [months, setMonths] = useState<Record<string, CommitsByDay | "failed">>({})
    const asked = useRef(new Set<string>())

    const load = useCallback(async (month: string) => {
        if (asked.current.has(month)) return
        asked.current.add(month)
        try {
            const res = await fetch(`/api/commits?month=${month}`)
            if (!res.ok) throw new Error(String(res.status))
            const days: CommitsByDay = await res.json()
            setMonths((all) => ({ ...all, [month]: days }))
        } catch {
            setMonths((all) => ({ ...all, [month]: "failed" }))
            asked.current.delete(month) // The next hover tries again.
        }
    }, [])

    return { months, load }
}

function DayCard({ day, commits }: { day: Day; commits: Commit[] | "failed" | undefined }) {
    const list = Array.isArray(commits) ? commits : []
    // GitHub also counts pull requests, issues, reviews, merges and private commits.
    const others = day.count - list.length
    return (
        <>
            <p className="flex items-baseline justify-between gap-3">
                <span className="text-[0.8125rem] font-medium">{contributions(day.count)}</span>
                <span className="font-mono text-[0.6875rem] text-muted-foreground">{format(day.date, { month: "short", day: "numeric", year: "numeric" })}</span>
            </p>
            {day.count > 0 && (
                <div className="mt-2.5 border-t border-line pt-2.5 text-xs">
                    {commits === undefined ? (
                        <div className="space-y-2.5 py-0.5" aria-label="Loading commits">
                            <span className="block h-2.5 w-4/5 animate-pulse rounded-sm bg-secondary" />
                            <span className="block h-2.5 w-3/5 animate-pulse rounded-sm bg-secondary" />
                        </div>
                    ) : commits === "failed" ? (
                        <p className="text-muted-foreground">The commits aren&apos;t loading right now.</p>
                    ) : list.length === 0 ? (
                        <p className="text-muted-foreground">No public commits. These are pull requests, reviews or private work.</p>
                    ) : (
                        <ul className="space-y-2">
                            {list.slice(0, SHOWN).map(({ sha, message, repo, url }) => (
                                <li key={sha}>
                                    <a href={url} target="_blank" rel="noopener noreferrer" className="group/commit block">
                                        <span className="block truncate group-hover/commit:underline">{message}</span>
                                        <span className="block truncate font-mono text-[0.6875rem] text-muted-foreground">{repo}</span>
                                    </a>
                                </li>
                            ))}
                            {(list.length > SHOWN || others > 0) && (
                                <li className="text-muted-foreground">
                                    {list.length > SHOWN && `${list.length - SHOWN} more ${list.length - SHOWN === 1 ? "commit" : "commits"}`}
                                    {list.length > SHOWN && others > 0 && ", and "}
                                    {others > 0 && `${others} from pull requests, merges or private work`}
                                </li>
                            )}
                        </ul>
                    )}
                </div>
            )}
        </>
    )
}

function Heatmap({ days, ready }: { days: Day[]; ready: boolean }) {
    const { months, load } = useCommits()
    const root = useRef<HTMLDivElement>(null)
    const scroller = useRef<HTMLDivElement>(null)
    const grid = useRef<HTMLDivElement>(null)
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
    const [open, setOpen] = useState<{ index: number; style: CSSProperties } | null>(null)
    const [focus, setFocus] = useState<number | null>(null)

    const lead = days.length ? utc(days[0].date).getUTCDay() : 0
    const weeks = Math.ceil((lead + days.length) / 7)
    const tabStop = focus ?? days.length - 1

    // Each month's name sits over the week that holds its first day.
    const labels = useMemo(
        () =>
            days.flatMap(({ date }, i) => {
                const week = Math.floor((lead + i) / 7)
                return date.endsWith("-01") && week < weeks - 1 ? [{ month: format(date, { month: "short" }), week }] : []
            }),
        [days, lead, weeks]
    )

    // Narrow screens open on the latest weeks.
    useLayoutEffect(() => {
        if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
    }, [weeks])

    const show = useCallback(
        (index: number, wait = 0) => {
            clearTimeout(timer.current)
            timer.current = setTimeout(() => {
                const cell = grid.current?.querySelector<HTMLElement>(`[data-day="${index}"]`)
                if (!cell || !root.current) return
                const box = root.current.getBoundingClientRect()
                const at = cell.getBoundingClientRect()
                const width = Math.min(CARD_WIDTH, box.width)
                const center = at.left - box.left + at.width / 2
                const left = Math.max(0, Math.min(center - width / 2, box.width - width))
                // Above the day, or below it when the header would cover the card.
                setOpen({ index, style: at.top < CARD_ROOM ? { left, top: at.bottom - box.top + 6 } : { left, bottom: box.bottom - at.top + 6 } })
                if (days[index].count > 0) load(days[index].date.slice(0, 7))
            }, wait)
        },
        [days, load]
    )
    // Long enough to move the pointer from a day onto its card.
    const hide = useCallback(() => {
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setOpen(null), 140)
    }, [])

    useEffect(() => () => clearTimeout(timer.current), [])

    // Touch has no "leave": a tap anywhere else closes the card.
    const isOpen = open !== null
    useEffect(() => {
        if (!isOpen) return
        const close = (e: PointerEvent) => {
            if (!root.current?.contains(e.target as Node)) setOpen(null)
        }
        document.addEventListener("pointerdown", close)
        return () => document.removeEventListener("pointerdown", close)
    }, [isOpen])

    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") return setOpen(null)
        const step = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }[e.key]
        if (!step) return
        e.preventDefault()
        const next = Math.max(0, Math.min(days.length - 1, tabStop + step))
        grid.current?.querySelector<HTMLElement>(`[data-day="${next}"]`)?.focus()
    }

    const day = open && days[open.index]
    const month = day && months[day.date.slice(0, 7)]

    return (
        <div ref={root} className="relative" onPointerLeave={(e) => e.pointerType === "mouse" && hide()}>
            <div ref={scroller} onScroll={() => setOpen(null)} className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <div className="min-w-[42.5rem]">
                    <div aria-hidden="true" className="grid h-5 gap-[3px] font-mono text-[0.6875rem] leading-none text-muted-foreground" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}>
                        {ready && labels.map(({ month, week }) => (
                            <span key={`${month}-${week}`} className="row-start-1 w-0 whitespace-nowrap" style={{ gridColumnStart: week + 1 }}>
                                {month}
                            </span>
                        ))}
                    </div>
                    <div
                        ref={grid}
                        role="group"
                        aria-label="Contributions by day. Use the arrow keys to move."
                        aria-busy={!ready}
                        onKeyDown={onKeyDown}
                        className="grid grid-flow-col grid-rows-7 gap-[3px]"
                        style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }}
                    >
                        {days.map(({ date, count, level }, i) => (
                            <button
                                key={date}
                                type="button"
                                data-day={i}
                                tabIndex={ready && i === tabStop ? 0 : -1}
                                aria-label={`${contributions(count)} on ${format(date, { month: "long", day: "numeric", year: "numeric" })}`}
                                style={{ gridRowStart: i === 0 ? lead + 1 : undefined, transitionDelay: ready ? `${Math.floor((lead + i) / 7) * 7}ms` : undefined }}
                                onPointerEnter={(e) => ready && e.pointerType === "mouse" && show(i, open ? 30 : 90)}
                                onClick={() => ready && show(i)}
                                onFocus={(e) => {
                                    setFocus(i)
                                    if (e.currentTarget.matches(":focus-visible")) show(i)
                                }}
                                onBlur={(e) => !root.current?.contains(e.relatedTarget) && hide()}
                                className={cn(
                                    "aspect-square w-full cursor-default rounded-[2.5px] transition-[background-color] duration-500 hover:outline-[1.5px] hover:outline-foreground/60 focus-visible:outline-2 focus-visible:outline-ring motion-reduce:transition-none",
                                    HEAT[level],
                                    open?.index === i && "outline-[1.5px] outline-foreground/60"
                                )}
                            />
                        ))}
                    </div>
                </div>
            </div>
            {open && day && (
                <div
                    role="status"
                    onPointerEnter={() => clearTimeout(timer.current)}
                    className="absolute z-20 w-72 max-w-full animate-in rounded-lg border border-line bg-popover p-3 text-popover-foreground shadow-lg duration-150 fade-in-0 dark:shadow-black/50"
                    style={open.style}
                >
                    <DayCard day={day} commits={month === undefined || month === "failed" ? month : (month?.[day.date] ?? [])} />
                </div>
            )}
        </div>
    )
}

export function GitHubActivitySection({ username = site.githubUser }: { username?: string }) {
    const [days, setDays] = useState<Day[] | null>(null)
    const [failed, setFailed] = useState(false)

    useEffect(() => {
        let live = true
        fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`)
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
            .then((data: { contributions: Day[] }) => live && setDays(shade(data.contributions)))
            .catch((error) => {
                console.error("GitHub contributions failed:", error)
                if (live) setFailed(true)
            })
        return () => {
            live = false
        }
    }, [username])

    const total = days?.reduce((sum, d) => sum + d.count, 0) ?? 0

    return (
        <Section
            id="github"
            title="GitHub"
            action={
                <a href={socials[0].href} target="_blank" rel="noopener noreferrer" className="link">
                    @{username}
                </a>
            }
        >
            <div className="px-4 py-5 sm:px-6">
                {failed ? (
                    <p className="text-sm text-muted-foreground">The contribution graph isn&apos;t loading right now.</p>
                ) : (
                    <>
                        <Heatmap days={days ?? BLANK} ready={days !== null} />
                        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-muted-foreground">
                            <p className={cn("tabular-nums transition-opacity duration-500", !days && "opacity-0")}>
                                <span className="font-medium text-foreground">{total.toLocaleString("en-US")}</span> contributions in the last year
                            </p>
                            <p className="flex items-center gap-1.5" aria-hidden="true">
                                Less
                                <span className="flex gap-[3px]">
                                    {HEAT.map((heat) => (
                                        <span key={heat} className={cn("size-2.5 rounded-[2.5px]", heat)} />
                                    ))}
                                </span>
                                More
                            </p>
                        </div>
                    </>
                )}
            </div>
        </Section>
    )
}
