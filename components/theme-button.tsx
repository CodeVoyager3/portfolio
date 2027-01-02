"use client"

import { useCallback, useRef } from "react"
import { flushSync } from "react-dom"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { motionOk } from "@/lib/gsap"

/** Switches day and night. The new theme spreads out from the button. */
export function useThemeSwitch() {
    const button = useRef<HTMLButtonElement>(null)
    const { resolvedTheme, setTheme } = useTheme()

    const switchTheme = useCallback(() => {
        const next = resolvedTheme === "dark" ? "light" : "dark"
        const box = button.current?.getBoundingClientRect()
        const html = document.documentElement
        if (box) {
            html.style.setProperty("--vt-x", `${box.left + box.width / 2}px`)
            html.style.setProperty("--vt-y", `${box.top + box.height / 2}px`)
        }
        // flushSync so the class is on <html> before the browser takes its second snapshot.
        const apply = () => flushSync(() => setTheme(next))
        if ("startViewTransition" in document && motionOk()) document.startViewTransition(apply)
        else apply()
    }, [resolvedTheme, setTheme])

    return { button, switchTheme }
}

export function ThemeButton({ button, switchTheme }: ReturnType<typeof useThemeSwitch>) {
    return (
        <button
            ref={button}
            type="button"
            onClick={switchTheme}
            aria-label="Switch between day and night"
            className="flex size-8 items-center justify-center rounded-md transition-colors hover:bg-secondary hover:text-foreground"
        >
            <Sun className="hidden size-4 dark:block" aria-hidden="true" />
            <Moon className="size-4 dark:hidden" aria-hidden="true" />
        </button>
    )
}
