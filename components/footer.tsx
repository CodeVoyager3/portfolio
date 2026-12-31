"use client"

import { useRef } from "react"
import { ActionButton } from "@/components/action"
import { useContact } from "@/components/contact"
import { Letters, lettersOf } from "@/components/letters"
import { SocialLinks } from "@/components/social-links"
import { VisitorCount } from "@/components/visitor-count"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { site } from "@/lib/site"

export function Footer() {
    const openContact = useContact()

    return (
        <footer className="border-t border-line">
            <div className="flex flex-col items-start justify-between gap-6 px-5 py-12 sm:flex-row sm:items-center md:px-6 md:py-16">
                <p className="max-w-[16em] text-[clamp(1.75rem,4vw,2.5rem)] leading-[1.12] font-semibold tracking-[-0.02em] text-balance">
                    Got something to build, break or fix?
                </p>
                <ActionButton look="solid" onClick={openContact} className="shrink-0">
                    Get in touch
                </ActionButton>
            </div>

            <FixedName />

            <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line px-5 py-4 text-[0.9375rem] text-muted-foreground md:px-6">
                <p>© {new Date().getFullYear()} {site.name}</p>
                <VisitorCount />
                <a href={site.coffee} target="_blank" rel="noopener noreferrer" className="link">
                    Buy me a coffee
                </a>
                <SocialLinks />
            </div>
        </footer>
    )
}

/** Arrives in pieces and is repaired by the last stretch of scrolling. */
function FixedName() {
    const root = useRef<HTMLDivElement>(null)

    useGSAP(
        () => {
            if (!motionOk()) return
            const x = [-6, 9, -12, 7, 14, -9, 5, 10]
            const y = [34, 58, 22, 66, 40, 72, 28, 52]
            const turn = [-14, 11, -8, 24, -19, 9, 16, -12]
            gsap.fromTo(
                lettersOf(root.current),
                {
                    xPercent: (i) => x[i % 8],
                    yPercent: (i) => y[i % 8],
                    rotation: (i) => turn[i % 8],
                },
                {
                    xPercent: 0,
                    yPercent: 0,
                    rotation: 0,
                    ease: "power2.inOut",
                    stagger: 0.06,
                    scrollTrigger: { trigger: root.current, start: "top 96%", end: "bottom bottom", scrub: 0.5 },
                }
            )
        },
        { scope: root }
    )

    return (
        <div ref={root} aria-hidden="true" className="@container overflow-hidden border-t border-line">
            <div className="wordmark block pt-[3cqw] pl-[2.1cqw] text-[22.2cqw] leading-[0.79]">
                <Letters text={site.shortName} />
            </div>
        </div>
    )
}
