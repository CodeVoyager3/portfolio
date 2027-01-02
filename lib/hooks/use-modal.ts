import { useEffect, type RefObject } from "react"
import { lockScroll } from "@/components/smooth-scroll"

const FOCUSABLE = "button:not(:disabled), input, textarea, video[controls], iframe, a[href]"

/**
 * What every pop-up needs: the page behind stays still, focus moves to `first`, stays
 * inside and goes back where it came from, and Escape closes. Keep `onClose` stable.
 */
export function useModal(panel: RefObject<HTMLElement | null>, onClose: () => void, first: string) {
    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null
        lockScroll(true)
        panel.current?.querySelector<HTMLElement>(first)?.focus()

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") return onClose()
            if (e.key !== "Tab" || !panel.current) return
            const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
            const start = items[0]
            const end = items[items.length - 1]
            if (e.shiftKey && document.activeElement === start) {
                e.preventDefault()
                end?.focus()
            } else if (!e.shiftKey && document.activeElement === end) {
                e.preventDefault()
                start?.focus()
            }
        }
        window.addEventListener("keydown", onKey)
        return () => {
            window.removeEventListener("keydown", onKey)
            lockScroll(false)
            opener?.focus({ preventScroll: true })
        }
    }, [panel, onClose, first])
}
