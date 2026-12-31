"use client"

import { useRef, useSyncExternalStore, type ReactNode } from "react"
import { ActionButton, ActionLink } from "@/components/action"
import { useContact } from "@/components/contact"
import { Letters, lettersOf } from "@/components/letters"
import { SceneBanner } from "@/components/scene-banner"
import { SocialLinks } from "@/components/social-links"
import { SpotifyEqualizer } from "@/components/spotify-equalizer"
import { useSpotify } from "@/hooks/use-spotify"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { onReveal } from "@/lib/intro"
import { playAct, type LetterAct } from "@/lib/letter-acts"
import { site } from "@/lib/site"

export function HeroSection() {
    const openContact = useContact()

    return (
        <section aria-label="Introduction">
            <SceneBanner />

            <div className="border-t border-line md:grid md:grid-cols-[var(--rail)_minmax(0,1fr)]">
                <div className="relative flex items-center gap-4 p-5 md:p-0">
                    {/* eslint-disable-next-line @next/next/no-img-element -- GitHub avatar, always current */}
                    <img
                        src={site.avatar}
                        alt="Amritesh at a desk, seen from behind, with code on two screens"
                        className="size-20 shrink-0 bg-secondary object-cover max-md:rounded-md md:absolute md:inset-0 md:size-full"
                    />
                    <div className="md:hidden">
                        <Identity />
                    </div>
                </div>

                <div className="border-line px-5 pb-8 md:border-l md:px-7 md:pt-7 md:pb-9">
                    <div className="hidden md:block">
                        <Identity />
                    </div>
                    <Statement />
                    <p className="mt-5 max-w-[38rem] text-[1.0625rem] leading-[1.6] text-muted-foreground">
                        I&apos;m a full-stack developer and open-source contributor. I work mostly in TypeScript, React,
                        Next.js and PostgreSQL, and I care as much about a solid backend as a clean interface. Lately
                        I&apos;ve been exploring generative AI and where it fits in modern apps.
                    </p>
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <div className="flex gap-2.5">
                            <ActionLink look="solid" href={site.resume} target="_blank" rel="noopener noreferrer">
                                Résumé
                            </ActionLink>
                            <ActionButton onClick={openContact}>Get in touch</ActionButton>
                        </div>
                        <SocialLinks />
                    </div>
                </div>
            </div>

            <dl className="grid grid-cols-2 border-t border-line md:grid-cols-[var(--rail)_repeat(3,minmax(0,1fr))]">
                <Fact label="Open to" className="md:pl-6">
                    Full-stack roles and internships
                </Fact>
                <Fact label="Studying" className="border-l md:pl-7">
                    B.Tech CSE at MAIT, until 2028
                </Fact>
                <Fact label="New Delhi" className="border-t md:border-t-0 md:border-l">
                    <DelhiTime />
                </Fact>
                <NowPlaying />
            </dl>
        </section>
    )
}

function Identity() {
    return (
        <>
            <h1 className="text-2xl leading-tight font-semibold tracking-[-0.01em]">{site.name}</h1>
            <p className="mt-0.5 text-[1.0625rem] text-muted-foreground">{site.role}</p>
        </>
    )
}

const acts: LetterAct[] = ["build", "break", "fix"]

/** Each verb does what it says: once on arrival, then whenever it is touched. */
function Statement() {
    const root = useRef<HTMLParagraphElement>(null)
    const { contextSafe } = useGSAP(
        () => {
            if (!motionOk()) return
            const words = gsap.utils.toArray<HTMLElement>("[data-verb]")
            return onReveal(() => {
                words.forEach((word, i) =>
                    gsap.delayedCall(0.7 + i * 0.75, () => playAct(acts[i], lettersOf(word)))
                )
            })
        },
        { scope: root }
    )

    const play = contextSafe((act: LetterAct, target: Element) => {
        if (motionOk()) playAct(act, lettersOf(target))
    })

    // The comma stays inside the unbreakable run, or it can wrap to a line of its own.
    const verb = (act: LetterAct, after = "") => (
        <span className="whitespace-nowrap">
            <span
                data-verb
                onPointerEnter={(e) => play(act, e.currentTarget)}
                className="border-b-[3px] border-primary"
            >
                <Letters text={act} />
            </span>
            {after}
        </span>
    )

    return (
        <p
            ref={root}
            className="mt-1 max-w-[17em] text-[clamp(2.125rem,5.4vw,3.375rem)] leading-[1.12] font-semibold tracking-[-0.025em] text-balance md:mt-7"
        >
            I&apos;m just a techie who loves to {verb("build", ",")} {verb("break")} and {verb("fix")} things.
        </p>
    )
}

function Fact({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
    return (
        <div className={`min-w-0 border-line px-5 py-4 ${className}`}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="mt-0.5 leading-snug font-medium">{children}</dd>
        </div>
    )
}

const clock = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
})

const onTick = (tick: () => void) => {
    const id = setInterval(tick, 5000)
    return () => clearInterval(id)
}

function DelhiTime() {
    const time = useSyncExternalStore(onTick, () => clock.format(new Date()), () => "")
    return <span className="tabular-nums">{time ? `${time}, local time` : "\u00a0"}</span>
}

function NowPlaying() {
    const { data, isPlaying } = useSpotify()
    const track = data?.title ? data : null

    return (
        <Fact label={track && !isPlaying ? "Last played" : "Listening to"} className="border-t border-l md:border-t-0">
            {track ? (
                <a
                    href={track.songUrl || "https://open.spotify.com"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center gap-2 transition-colors hover:text-muted-foreground"
                >
                    {isPlaying && <SpotifyEqualizer isPlaying size="sm" barColor="bg-primary" />}
                    <span className="truncate">
                        {track.title}
                        {track.artist ? ` by ${track.artist}` : ""}
                    </span>
                </a>
            ) : (
                "Nothing right now"
            )}
        </Fact>
    )
}
