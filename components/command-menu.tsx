"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { Search } from "lucide-react"
import { useBooking } from "@/components/book-call"
import { useCoffee } from "@/components/coffee"
import { useContact } from "@/components/contact"
import { lockScroll } from "@/components/smooth-scroll"
import { featured, site, socials } from "@/lib/site"

const sections = ["About", "Experience", "Projects", "Skills", "Hackathons", "GitHub", "Education", "Books"]

interface Command {
    group: string
    label: string
    run: () => void
}

/** The search pill in the header, and the palette it opens (also Ctrl or Cmd K). */
export function CommandMenu({ onToggleTheme }: { onToggleTheme: () => void }) {
    const [open, setOpen] = useState(false)

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault()
                setOpen((v) => !v)
            }
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [])

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Search the site"
                className="flex h-7 items-center gap-1.5 rounded-md border border-line px-2 text-xs text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
                <Search className="size-3.5" aria-hidden="true" />
                <span className="max-sm:hidden">Search</span>
                <kbd className="ml-2 rounded-sm bg-secondary px-1 font-mono text-[0.625rem] leading-4 max-sm:hidden">⌘K</kbd>
            </button>
            {open && <Palette onClose={() => setOpen(false)} onToggleTheme={onToggleTheme} />}
        </>
    )
}

function Palette({ onClose, onToggleTheme }: { onClose: () => void; onToggleTheme: () => void }) {
    const router = useRouter()
    const openContact = useContact()
    const openBooking = useBooking()
    const openCoffee = useCoffee()
    const input = useRef<HTMLInputElement>(null)
    const list = useRef<HTMLUListElement>(null)
    const [query, setQuery] = useState("")
    const [active, setActive] = useState(0)

    const commands = useMemo<Command[]>(() => {
        const visit = (href: string) => () => window.open(href, "_blank", "noopener,noreferrer")
        return [
            ...sections.map((label) => ({ group: "Go to", label, run: () => router.push(`/#${label.toLowerCase()}`) })),
            { group: "Pages", label: "All projects", run: () => router.push("/projects") },
            { group: "Pages", label: "Hackathon posts", run: () => router.push("/hackathons") },
            ...featured.map((p) => ({ group: "Open", label: `${p.name} live`, run: visit(p.live) })),
            { group: "Open", label: "Résumé", run: visit(site.resume) },
            ...socials.map((s) => ({ group: "Open", label: s.label, run: visit(s.href) })),
            { group: "Do", label: "Book a call", run: openBooking },
            { group: "Do", label: "Send a message", run: openContact },
            { group: "Do", label: "Buy me a coffee", run: openCoffee },
            { group: "Do", label: "Switch theme", run: onToggleTheme },
        ]
    }, [router, openContact, openBooking, openCoffee, onToggleTheme])

    const shown = commands.filter((c) => `${c.group} ${c.label}`.toLowerCase().includes(query.trim().toLowerCase()))

    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null
        lockScroll(true)
        input.current?.focus()
        return () => {
            lockScroll(false)
            opener?.focus({ preventScroll: true })
        }
    }, [])

    const choose = (command?: Command) => {
        if (!command) return
        onClose()
        // After the palette has unlocked scrolling and handed focus back.
        setTimeout(command.run, 0)
    }

    const onKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") onClose()
        else if (e.key === "Enter") choose(shown[active])
        else if (e.key === "Tab") e.preventDefault()
        else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault()
            const next = (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % Math.max(shown.length, 1)
            setActive(next)
            list.current?.querySelectorAll("[role=option]")[next]?.scrollIntoView({ block: "nearest" })
        }
    }

    return (
        <div className="fixed inset-0 z-[80] h-dvh px-4 pt-[14vh]" onKeyDown={onKeyDown}>
            <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px]" onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                aria-label="Search the site"
                className="relative mx-auto max-w-md overflow-hidden rounded-lg border border-line bg-popover shadow-2xl shadow-black/20"
            >
                <label className="flex items-center gap-2 border-b border-line px-3">
                    <Search className="size-4 text-muted-foreground" aria-hidden="true" />
                    <input
                        ref={input}
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value)
                            setActive(0)
                        }}
                        placeholder="Search sections, projects and links"
                        role="combobox"
                        aria-expanded="true"
                        aria-controls="command-list"
                        aria-activedescendant={shown[active] ? `command-${active}` : undefined}
                        className="h-11 w-full bg-transparent text-base outline-none! placeholder:text-muted-foreground sm:text-sm"
                    />
                </label>
                <ul ref={list} id="command-list" role="listbox" aria-label="Results" data-lenis-prevent className="max-h-72 overflow-y-auto p-1.5 text-sm">
                    {shown.map((command, i) => (
                        <li
                            key={`${command.group}-${command.label}`}
                            id={`command-${i}`}
                            role="option"
                            aria-selected={i === active}
                            onPointerMove={() => setActive(i)}
                            onClick={() => choose(command)}
                            className="flex h-9 items-center justify-between rounded-md px-2.5 aria-selected:bg-secondary"
                        >
                            {command.label}
                            <span className="text-xs text-muted-foreground">{command.group}</span>
                        </li>
                    ))}
                    {shown.length === 0 && <li className="px-2.5 py-6 text-center text-muted-foreground">Nothing matches “{query}”</li>}
                </ul>
            </div>
        </div>
    )
}
