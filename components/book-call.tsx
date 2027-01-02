"use client"

import { useCallback, type ComponentProps, type MouseEvent } from "react"
import { useTheme } from "next-themes"
import { LinkButton } from "@/components/ui-bits"
import { site } from "@/lib/site"

const NAMESPACE = "book"
const GIVE_UP = 6000

/** Cal.com's own embed. Nothing is loaded from Cal.com until someone reaches for the button. */
async function loadCal() {
    const { getCalApi } = await import("@calcom/embed-react")
    return getCalApi({ namespace: NAMESPACE })
}
let pending: ReturnType<typeof loadCal> | undefined
const prepare = () => {
    pending ??= loadCal()
    pending.catch(() => (pending = undefined))
    return pending
}

const leave = () => window.location.assign(site.booking)

/** Opens the calendar over the page. If Cal.com cannot load, goes to the booking page instead. */
export function useBooking() {
    const { resolvedTheme } = useTheme()

    return useCallback(async () => {
        const timer = setTimeout(() => {
            if (!document.querySelector("cal-modal-box")) leave()
        }, GIVE_UP)
        try {
            const cal = await prepare()
            cal("ui", {
                cssVarsPerTheme: { light: { "cal-brand": "#0a0a0a" }, dark: { "cal-brand": "#fafafa" } },
                hideEventTypeDetails: false,
            })
            cal("modal", {
                calLink: new URL(site.booking).pathname.slice(1),
                config: { layout: "month_view", theme: resolvedTheme === "light" ? "light" : "dark" },
            })
        } catch {
            clearTimeout(timer)
            leave()
        }
    }, [resolvedTheme])
}

/** A real link, so it opens in a new tab on request and works without the popup. */
export function BookCall(props: Omit<ComponentProps<typeof LinkButton>, "href" | "onClick">) {
    const open = useBooking()

    const onClick = (e: MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        open()
    }

    return <LinkButton {...props} href={site.booking} onClick={onClick} onPointerEnter={prepare} onFocus={prepare} />
}
