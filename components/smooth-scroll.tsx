"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import Lenis from "lenis"
import { gsap, motionOk, ScrollTrigger } from "@/lib/gsap"
import { introPending, onReveal } from "@/lib/intro"

let lenis: Lenis | null = null

/** Freeze the page behind a dialog. Safe to call when Lenis is not running. */
export function lockScroll(locked: boolean) {
    document.documentElement.style.overflow = locked ? "hidden" : ""
    if (locked) lenis?.stop()
    else lenis?.start()
}

/** Lenis drives the scroll, GSAP's ticker drives Lenis, ScrollTrigger listens. */
export function SmoothScroll() {
    const pathname = usePathname()
    // Plain scrolling where there is work to do or a form to fill in.
    const enabled = !/^\/(admin|login|sign-up)/.test(pathname ?? "")

    useEffect(() => {
        if (!enabled || !motionOk()) return

        const instance = new Lenis({ lerp: 0.12, anchors: true })
        lenis = instance
        const raf = (time: number) => instance.raf(time * 1000)

        instance.on("scroll", ScrollTrigger.update)
        gsap.ticker.add(raf)
        gsap.ticker.lagSmoothing(0)

        if (introPending()) instance.stop()
        const off = onReveal(() => instance.start())

        return () => {
            off()
            gsap.ticker.remove(raf)
            instance.destroy()
            lenis = null
        }
    }, [enabled])

    return null
}
