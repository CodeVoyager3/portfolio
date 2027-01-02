"use client"

import { BookCall } from "@/components/book-call"
import { CoffeeButton } from "@/components/coffee-button"
import { useContact } from "@/components/contact"
import { Button } from "@/components/ui-bits"
import { VisitorCount } from "@/components/visitor-count"
import { site } from "@/lib/site"

export function Footer() {
    const openContact = useContact()

    return (
        <footer>
            <div className="band" aria-hidden="true" />
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
                <p className="text-[0.9375rem] font-medium tracking-tight">Got something to build, break or fix?</p>
                <div className="flex gap-2">
                    <BookCall look="solid">Book a call</BookCall>
                    <Button onClick={openContact}>Send a message</Button>
                </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line px-4 py-5 sm:px-6">
                <p className="text-[0.8125rem] text-muted-foreground">If something here helped you, you can keep me awake for the next one.</p>
                <CoffeeButton />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-4 font-mono text-xs leading-5 text-muted-foreground sm:px-6">
                <p>© {new Date().getFullYear()} {site.name}</p>
                <VisitorCount />
            </div>
        </footer>
    )
}
