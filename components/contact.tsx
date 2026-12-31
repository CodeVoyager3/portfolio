"use client"

import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { Loader2, X } from "lucide-react"
import { lockScroll } from "@/components/smooth-scroll"
import { Button } from "@/components/ui-bits"

const ContactContext = createContext<() => void>(() => {})

/** Opens the contact dialog from anywhere inside PageLayout. */
export const useContact = () => useContext(ContactContext)

export function ContactProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false)
    const open = useCallback(() => setIsOpen(true), [])
    const close = useCallback(() => setIsOpen(false), [])

    return (
        <ContactContext.Provider value={open}>
            {children}
            <AnimatePresence>{isOpen && <ContactDialog key="contact" onClose={close} />}</AnimatePresence>
        </ContactContext.Provider>
    )
}

const field =
    "w-full rounded-md border border-input bg-background px-3 py-2 text-base sm:text-sm transition-colors placeholder:text-muted-foreground/70 hover:border-foreground/40"

function ContactDialog({ onClose }: { onClose: () => void }) {
    const panel = useRef<HTMLDivElement>(null)
    const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle")

    // Focus moves in, stays in, and goes back where it came from.
    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null
        lockScroll(true)
        panel.current?.querySelector<HTMLElement>("input")?.focus()

        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") return onClose()
            if (e.key !== "Tab" || !panel.current) return
            const items = [...panel.current.querySelectorAll<HTMLElement>("button:not(:disabled), input, textarea")]
            const first = items[0]
            const last = items[items.length - 1]
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault()
                last?.focus()
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault()
                first?.focus()
            }
        }
        window.addEventListener("keydown", onKey)
        return () => {
            window.removeEventListener("keydown", onKey)
            lockScroll(false)
            opener?.focus()
        }
    }, [onClose])

    async function send(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const data = Object.fromEntries(new FormData(e.currentTarget))
        setStatus("sending")
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            })
            setStatus(res.ok ? "sent" : "failed")
        } catch {
            setStatus("failed")
        }
    }

    return (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
                className="absolute inset-0 bg-background/80 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
            />
            <motion.div
                ref={panel}
                role="dialog"
                aria-modal="true"
                aria-labelledby="contact-title"
                data-lenis-prevent
                className="relative max-h-[92dvh] w-full max-w-md overflow-y-auto border border-line bg-card sm:rounded-lg"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
                <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5">
                    <h2 id="contact-title" className="text-base font-semibold tracking-tight">
                        Get in touch
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="flex size-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>

                {status === "sent" ? (
                    <div className="px-5 py-12" role="status">
                        <p className="text-base font-semibold">Message sent.</p>
                        <p className="mt-1 text-sm text-muted-foreground">Thanks for writing. I&apos;ll reply by email.</p>
                    </div>
                ) : (
                    <form onSubmit={send} className="space-y-4 p-5 text-sm">
                        <label className="block">
                            <span className="mb-1.5 block font-medium">Name</span>
                            <input name="name" required autoComplete="name" className={field} />
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block font-medium">Email</span>
                            <input name="email" type="email" required autoComplete="email" className={field} />
                        </label>
                        <label className="block">
                            <span className="mb-1.5 block font-medium">Message</span>
                            <textarea
                                name="message"
                                required
                                rows={5}
                                placeholder="What are you working on?"
                                className={`${field} resize-none`}
                            />
                        </label>
                        {status === "failed" && (
                            <p role="alert" className="text-destructive">
                                That didn&apos;t send. Check your connection and try again.
                            </p>
                        )}
                        <Button look="solid" type="submit" disabled={status === "sending"} className="h-9 w-full text-sm">
                            {status === "sending" && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
                            {status === "sending" ? "Sending" : "Send message"}
                        </Button>
                    </form>
                )}
            </motion.div>
        </div>
    )
}
