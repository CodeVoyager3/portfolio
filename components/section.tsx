"use client"

import { useRef, type ReactNode } from "react"
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { cn } from "@/lib/utils"

interface SectionProps {
    id: string
    title: string
    /** Sits under the title: a link or a filter. */
    action?: ReactNode
    /** Page titles are h1, home sections h2. */
    as?: "h1" | "h2"
    children: ReactNode
    className?: string
}

/**
 * One ruled band: title in the rail, content to its right. The title sticks
 * while its content scrolls, and every [data-rule] inside is drawn on entry.
 */
export function Section({ id, title, action, as: Heading = "h2", children, className }: SectionProps) {
    const root = useRef<HTMLElement>(null)

    useGSAP(
        () => {
            if (!motionOk()) return
            gsap.utils.toArray<HTMLElement>("[data-rule]").forEach((rule) => {
                gsap.from(rule, {
                    scaleX: 0,
                    duration: 1.1,
                    ease: "power3.inOut",
                    scrollTrigger: { trigger: rule, start: "top 94%", once: true },
                })
            })
            gsap.from("[data-title]", {
                yPercent: 105,
                duration: 0.8,
                ease: "power4.out",
                scrollTrigger: { trigger: root.current, start: "top 86%", once: true },
            })
        },
        { scope: root }
    )

    return (
        <section
            ref={root}
            id={id}
            aria-labelledby={`${id}-title`}
            className={cn(
                "relative scroll-mt-(--header) md:grid md:grid-cols-[var(--rail)_minmax(0,1fr)]",
                className
            )}
        >
            {/* A page title sits directly under the header, which already has a rule. */}
            {Heading === "h2" && <span data-rule className="rule" />}
            <div className="px-5 pt-7 md:px-6 md:pt-8 md:pb-8">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-3 md:sticky md:top-[calc(var(--header)+2rem)] md:flex-col">
                    <Heading id={`${id}-title`} className="overflow-hidden text-[1.375rem] leading-[1.25] font-semibold tracking-[-0.01em]">
                        <span data-title className="block">
                            {title}
                        </span>
                    </Heading>
                    {action}
                </div>
            </div>
            <div className="min-w-0 border-line md:border-l">{children}</div>
        </section>
    )
}

/** The rail's edge fills with sunflower as the page is read. */
export function Sheet({ children }: { children: ReactNode }) {
    const root = useRef<HTMLDivElement>(null)

    useGSAP(
        () => {
            if (!motionOk()) return
            gsap.fromTo(
                "[data-spine]",
                { scaleY: 0 },
                {
                    scaleY: 1,
                    ease: "none",
                    scrollTrigger: { trigger: root.current, start: "top center", end: "bottom center", scrub: 0.4 },
                }
            )

            // Projects stream in and the heatmap loads late. Re-measure every
            // trigger once the sheet's height settles.
            let timer: ReturnType<typeof setTimeout>
            const resize = new ResizeObserver(() => {
                clearTimeout(timer)
                timer = setTimeout(() => ScrollTrigger.refresh(), 150)
            })
            if (root.current) resize.observe(root.current)
            return () => {
                clearTimeout(timer)
                resize.disconnect()
            }
        },
        { scope: root }
    )

    return (
        <div ref={root} className="relative">
            {children}
            <span
                data-spine
                aria-hidden="true"
                className="absolute inset-y-0 left-(--rail) hidden w-0.5 origin-top bg-primary [transform:scaleY(0)] md:block"
            />
        </div>
    )
}
