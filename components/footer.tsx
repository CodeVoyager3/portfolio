"use client"

import { BookCall } from "@/components/book-call"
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
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line px-4 py-4 font-mono text-xs leading-5 text-muted-foreground sm:px-6">
                <p>© {new Date().getFullYear()} {site.name}</p>
                <VisitorCount />
                <a href={site.coffee} target="_blank" rel="noopener noreferrer" className="link">
                    Buy me a coffee
                </a>
            </div>
        </footer>
    )
}
