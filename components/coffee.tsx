"use client"

import { createContext, useCallback, useContext, useState, type ReactNode } from "react"
import { AnimatePresence } from "framer-motion"
import { Loader2 } from "lucide-react"
import { Modal } from "@/components/modal"
import { site } from "@/lib/site"

const CoffeeContext = createContext<() => void>(() => {})

/** Opens the coffee pop-up from anywhere inside PageLayout. */
export const useCoffee = () => useContext(CoffeeContext)

// The page that Buy Me a Coffee's own website widget loads, without its floating button.
const params = new URLSearchParams({ description: "Support me on Buy me a coffee!", color: "#FFDD00" })
const payment = `https://www.buymeacoffee.com/widget/page/${new URL(site.coffee).pathname.slice(1)}?${params}`

export function CoffeeProvider({ children }: { children: ReactNode }) {
    const [isOpen, setIsOpen] = useState(false)
    const open = useCallback(() => setIsOpen(true), [])
    const close = useCallback(() => setIsOpen(false), [])

    return (
        <CoffeeContext.Provider value={open}>
            {children}
            <AnimatePresence>{isOpen && <CoffeeDialog key="coffee" onClose={close} />}</AnimatePresence>
        </CoffeeContext.Provider>
    )
}

function CoffeeDialog({ onClose }: { onClose: () => void }) {
    const [loading, setLoading] = useState(true)

    return (
        <Modal title="Buy me a coffee" onClose={onClose} focus="button" className="max-w-[26.25rem]">
            {/* White in both themes, like the page inside it. */}
            <div className="relative h-[min(42rem,calc(100dvh-7rem))] bg-white">
                {loading && <Loader2 className="absolute inset-0 m-auto size-5 animate-spin text-neutral-400" aria-hidden="true" />}
                <iframe
                    src={payment}
                    title="Buy Me a Coffee payment"
                    allow="publickey-credentials-get *; payment *"
                    onLoad={() => setLoading(false)}
                    className="relative size-full"
                />
            </div>
            <p className="px-4 py-3 text-xs leading-5 text-muted-foreground">
                Paid through Buy Me a Coffee. Not loading?{" "}
                <a href={site.coffee} target="_blank" rel="noopener noreferrer" className="link text-foreground">
                    Open it in a new tab
                </a>
            </p>
        </Modal>
    )
}
