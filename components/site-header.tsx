"use client"

import { useCallback, useRef } from "react"
import { flushSync } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { CommandMenu } from "@/components/command-menu"
import { useContact } from "@/components/contact"
import { DotMark } from "@/components/dot-mark"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const links = [
    { href: "/projects", label: "Projects" },
    { href: "/hackathons", label: "Hackathons" },
]

const item = "relative flex h-full items-center px-2 transition-colors hover:text-foreground sm:px-2.5"

export function SiteHeader() {
    const root = useRef<HTMLElement>(null)
    const toggle = useRef<HTMLButtonElement>(null)
    const pathname = usePathname()
    const openContact = useContact()
    const { resolvedTheme, setTheme } = useTheme()

    // Reading progress, drawn on the header's own bottom rule.
    useGSAP(
        () => {
            if (!motionOk()) return
            gsap.fromTo(
                "[data-progress]",
                { scaleX: 0 },
                { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3, invalidateOnRefresh: true } }
            )
        },
        { scope: root, dependencies: [pathname], revertOnUpdate: true }
    )

    const switchTheme = useCallback(() => {
        const next = resolvedTheme === "dark" ? "light" : "dark"
        const box = toggle.current?.getBoundingClientRect()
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

    return (
        <header ref={root} className="sticky top-0 z-50 h-(--header) border-b border-line bg-background/85 backdrop-blur-md">
            <div className="flex h-full items-center justify-between gap-3 pr-2 pl-4 sm:pr-4 sm:pl-6">
                <Link href="/" aria-label={`${site.shortName}, home`} className="py-3">
                    <span data-wordmark className="block w-[5.625rem]">
                        <DotMark />
                    </span>
                </Link>
                <div className="flex h-full items-center gap-1.5 text-[0.8125rem] text-muted-foreground sm:gap-2">
                    <nav aria-label="Main" className="flex h-full items-center">
                        {links.map(({ href, label }) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={pathname === href ? "page" : undefined}
                                className={cn(item, pathname === href && "text-foreground")}
                            >
                                {label}
                            </Link>
                        ))}
                        <button type="button" onClick={openContact} className={cn(item, "max-sm:hidden")}>
                            Contact
                        </button>
                    </nav>
                    <CommandMenu onToggleTheme={switchTheme} />
                    <button
                        ref={toggle}
                        type="button"
                        onClick={switchTheme}
                        aria-label="Switch between day and night"
                        className="flex size-8 items-center justify-center rounded-md transition-colors hover:bg-secondary hover:text-foreground"
                    >
                        <Sun className="hidden size-4 dark:block" aria-hidden="true" />
                        <Moon className="size-4 dark:hidden" aria-hidden="true" />
                    </button>
                </div>
            </div>
            <span data-progress aria-hidden="true" className="absolute inset-x-0 -bottom-px h-px origin-left bg-foreground/70 [transform:scaleX(0)]" />
        </header>
    )
}
