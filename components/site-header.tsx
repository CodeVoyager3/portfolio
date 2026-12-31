"use client"

import { useRef } from "react"
import { flushSync } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { Moon, Sun } from "lucide-react"
import { useContact } from "@/components/contact"
import { Letters, lettersOf } from "@/components/letters"
import { motionOk } from "@/lib/gsap"
import { playAct } from "@/lib/letter-acts"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const links = [
    { href: "/projects", label: "Projects" },
    { href: "/hackathons", label: "Hackathons" },
]

const item =
    "relative flex h-full items-center px-2.5 text-[0.9375rem] transition-colors hover:text-foreground sm:px-3"

export function SiteHeader() {
    const pathname = usePathname()
    const openContact = useContact()

    return (
        <header className="sticky top-0 z-50 h-(--header) border-b border-line bg-background/85 backdrop-blur-md">
            <div className="flex h-full items-center justify-between pr-2 pl-5 md:pl-6">
                <Wordmark />
                <nav aria-label="Main" className="flex h-full items-center text-muted-foreground">
                    {links.map(({ href, label }) => {
                        const active = pathname === href
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    item,
                                    "after:absolute after:inset-x-2.5 after:-bottom-px after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform after:duration-300 hover:after:scale-x-100 sm:after:inset-x-3",
                                    active && "text-foreground after:scale-x-100"
                                )}
                            >
                                {label}
                            </Link>
                        )
                    })}
                    <button type="button" onClick={openContact} className={cn(item, "max-sm:hidden")}>
                        Contact
                    </button>
                    <ThemeToggle />
                </nav>
            </div>
        </header>
    )
}

function Wordmark() {
    const ref = useRef<HTMLAnchorElement>(null)
    const disturb = () => {
        if (motionOk()) playAct("break", lettersOf(ref.current))
    }

    return (
        <Link ref={ref} href="/" aria-label={`${site.shortName}, home`} onPointerEnter={disturb} className="py-3">
            <span data-wordmark className="wordmark text-2xl">
                <Letters text={site.shortName} />
            </span>
        </Link>
    )
}

function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme()

    const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
        const next = resolvedTheme === "dark" ? "light" : "dark"
        const box = e.currentTarget.getBoundingClientRect()
        const root = document.documentElement
        root.style.setProperty("--vt-x", `${box.left + box.width / 2}px`)
        root.style.setProperty("--vt-y", `${box.top + box.height / 2}px`)

        // flushSync so the class is on <html> before the browser takes its second snapshot.
        const apply = () => flushSync(() => setTheme(next))
        if ("startViewTransition" in document && motionOk()) document.startViewTransition(apply)
        else apply()
    }

    return (
        <button
            type="button"
            onClick={toggle}
            aria-label="Switch between day and night"
            className="group flex size-10 items-center justify-center rounded-md transition-colors hover:bg-secondary hover:text-foreground sm:ml-1"
        >
            <Sun className="hidden size-[1.125rem] transition-transform duration-500 group-hover:rotate-90 dark:block" aria-hidden="true" />
            <Moon className="size-[1.125rem] transition-transform duration-500 group-hover:-rotate-[25deg] dark:hidden" aria-hidden="true" />
        </button>
    )
}
