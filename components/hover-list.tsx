"use client"

import { useRef, type ReactNode } from "react"
import { gsap, motionOk } from "@/lib/gsap"
import { cn } from "@/lib/utils"

/** A list with one shared highlight that slides to whichever row is active. */
export function HoverList({ children, className }: { children: ReactNode; className?: string }) {
    const marker = useRef<HTMLLIElement>(null)

    const show = (target: EventTarget) => {
        const row = (target as Element).closest?.<HTMLElement>("[data-row]")
        if (!row || !marker.current) return
        const visible = Number(gsap.getProperty(marker.current, "opacity")) > 0
        const place = { y: row.offsetTop, height: row.offsetHeight }
        if (!visible || !motionOk()) gsap.set(marker.current, place)
        gsap.to(marker.current, { ...place, autoAlpha: 1, duration: 0.35, ease: "power3.out", overwrite: true })
    }

    const hide = () => {
        gsap.to(marker.current, { autoAlpha: 0, duration: 0.2, overwrite: true })
    }

    return (
        <ul
            className={cn("relative", className)}
            onPointerOver={(e) => e.pointerType !== "touch" && show(e.target)}
            onPointerLeave={hide}
            onFocus={(e) => show(e.target)}
            onBlur={hide}
        >
            <li
                ref={marker}
                role="presentation"
                className="pointer-events-none invisible absolute inset-x-0 top-0 h-0 border-l-2 border-primary bg-secondary/70 opacity-0"
            />
            {children}
        </ul>
    )
}

export function HoverRow({ children, first, className }: { children: ReactNode; first?: boolean; className?: string }) {
    return (
        <li data-row className={cn("group relative px-5 py-5 md:px-7 md:py-6", className)}>
            {!first && <span data-rule className="rule" />}
            {children}
        </li>
    )
}
