"use client"

import { useRef, useSyncExternalStore } from "react"
import { FileText, Mail } from "lucide-react"
import { useContact } from "@/components/contact"
import { SceneBanner } from "@/components/scene-banner"
import { SpotifyEqualizer } from "@/components/spotify-equalizer"
import { Button, LinkButton } from "@/components/ui-bits"
import { useSpotify } from "@/hooks/use-spotify"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { onReveal } from "@/lib/intro"
import { site } from "@/lib/site"

export function HeroSection() {
    const openContact = useContact()

    return (
        <section aria-label="Introduction">
            <SceneBanner />
            <div className="flex flex-col gap-x-6 gap-y-5 px-4 pt-3 pb-6 sm:flex-row sm:items-start sm:justify-between sm:px-6">
                <div className="flex gap-4">
                    <span className="size-[4.75rem] shrink-0 rounded-lg border border-line p-[3px]">
                        {/* eslint-disable-next-line @next/next/no-img-element -- GitHub avatar, always current */}
                        <img
                            src={site.avatar}
                            alt="Amritesh at a desk, seen from behind, with code on two screens"
                            className="size-full rounded-[5px] bg-secondary object-cover"
                        />
                    </span>
                    <div className="min-w-0">
                        <h1 className="text-xl leading-6 font-semibold tracking-[-0.025em]">{site.name}</h1>
                        <Roles />
                        <div className="mt-2 flex gap-2">
                            <LinkButton look="solid" href={site.resume} target="_blank" rel="noopener noreferrer">
                                <FileText className="size-3.5" aria-hidden="true" />
                                Résumé
                            </LinkButton>
                            <Button onClick={openContact}>
                                <Mail className="size-3.5" aria-hidden="true" />
                                Send a message
                            </Button>
                        </div>
                    </div>
                </div>
                <Status />
            </div>
        </section>
    )
}

/** One role at a time, swapped with a short blur. */
function Roles() {
    const root = useRef<HTMLParagraphElement>(null)

    useGSAP(
        () => {
            if (!motionOk()) return
            const roles = gsap.utils.toArray<HTMLElement>("[data-role]")
            let current = 0
            let timer: gsap.core.Tween | undefined

            // One swap at a time, then the next is scheduled. A repeating
            // timeline rewinds every swap at once and leaves all roles showing.
            const swap = () => {
                const from = roles[current]
                current = (current + 1) % roles.length
                gsap.to(from, { autoAlpha: 0, y: -5, filter: "blur(4px)", duration: 0.3, ease: "power2.in" })
                gsap.fromTo(
                    roles[current],
                    { autoAlpha: 0, y: 5, filter: "blur(4px)" },
                    { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.4, delay: 0.3, ease: "power2.out" }
                )
                timer = gsap.delayedCall(3.4, swap)
            }
            const off = onReveal(() => {
                timer = gsap.delayedCall(2.8, swap)
            })

            return () => {
                off()
                timer?.kill()
                gsap.killTweensOf(roles)
                gsap.set(roles, { clearProps: "all" })
            }
        },
        { scope: root }
    )

    return (
        <p ref={root} className="relative h-6 text-[0.9375rem] leading-6 text-muted-foreground">
            <span className="sr-only">{site.roles.join(", ")}</span>
            {site.roles.map((role, i) => (
                <span key={role} data-role aria-hidden="true" className={`absolute inset-0 whitespace-nowrap ${i ? "invisible" : ""}`}>
                    {role}
                </span>
            ))}
        </p>
    )
}

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" })

const onTick = (tick: () => void) => {
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
}

function Status() {
    const time = useSyncExternalStore(onTick, () => clock.format(new Date()), () => "")
    const { data, isPlaying } = useSpotify()

    return (
        <ul className="min-w-0 space-y-1.5 font-mono text-xs leading-4 text-muted-foreground sm:max-w-[17rem] sm:pt-1 sm:text-right">
            <li className="text-foreground">
                <span className="mr-2 inline-block size-1.5 rounded-full bg-chart-1 align-middle" aria-hidden="true" />
                Open to roles and internships
            </li>
            <li>New Delhi{time && `, ${time}`}</li>
            {data?.title && (
                <li>
                    <a
                        href={data.songUrl || "https://open.spotify.com"}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1.5 transition-colors hover:text-foreground"
                    >
                        {isPlaying && <SpotifyEqualizer isPlaying size="sm" barColor="bg-current" />}
                        <span className="truncate">
                            {isPlaying ? "" : "Last played "}
                            {data.title}
                        </span>
                    </a>
                </li>
            )}
        </ul>
    )
}
