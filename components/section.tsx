"use client"

import { useRef, type ReactNode } from "react"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { cn } from "@/lib/utils"

interface SectionProps {
    id: string
    title: string
    /** Right side of the heading row: a count, link or filter. */
    action?: ReactNode
    /** Page titles are h1, home sections h2. */
    as?: "h1" | "h2"
    children: ReactNode
    className?: string
}

/** A spacer band, a heading row with a rule under it, then the content. */
export function Section({ id, title, action, as: Heading = "h2", children, className }: SectionProps) {
    const root = useRef<HTMLElement>(null)

    useGSAP(
        () => {
            if (!motionOk()) return
            const scrollTrigger = { trigger: root.current, start: "top 90%", once: true }
            gsap.from("[data-rule]", { scaleX: 0, duration: 0.9, ease: "power3.inOut", scrollTrigger })
            // Opacity only: hiding it would take unread sections out of the tab order.
            gsap.from("[data-body]", { opacity: 0, y: 10, duration: 0.6, delay: 0.1, ease: "power2.out", clearProps: "all", scrollTrigger })
        },
        { scope: root }
    )

    return (
        <section ref={root} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-(--header)">
            {Heading === "h2" && <div className="band" aria-hidden="true" />}
            <div className="relative flex h-12 items-center justify-between gap-4 px-4 sm:px-6">
                <Heading id={`${id}-title`} className="text-xl font-semibold tracking-[-0.025em]">
                    {title}
                </Heading>
                {action && <div className="text-[0.8125rem] text-muted-foreground">{action}</div>}
                <span data-rule className="rule" />
            </div>
            <div data-body className={cn(className)}>
                {children}
            </div>
        </section>
    )
}
