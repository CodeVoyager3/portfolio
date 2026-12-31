"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { HoverList, HoverRow } from "@/components/hover-list"
import { Section } from "@/components/section"
import { gsap, motionOk, ScrollTrigger, useGSAP } from "@/lib/gsap"
import { hackathonWins } from "@/lib/hackathons"
import type { LinkedInEmbedData } from "@/lib/linkedin-embed"

const wins = hackathonWins.filter((win) => !win.repost)

const when = (iso?: string) =>
    iso
        ? new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
        : null

export function HackathonsSection() {
    const root = useRef<HTMLDivElement>(null)
    const photo = useRef<HTMLDivElement>(null)
    const [photos, setPhotos] = useState<Record<string, string>>({})
    const [current, setCurrent] = useState<string | null>(null)

    // Photos live in the LinkedIn posts. Fetch them only for a mouse, and only
    // once the section is close, so the home page never waits on LinkedIn.
    useEffect(() => {
        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return
        let live = true
        const trigger = ScrollTrigger.create({
            trigger: root.current,
            start: "top bottom+=300",
            once: true,
            onEnter: () => {
                wins.forEach(async ({ id, url }) => {
                    try {
                        const res = await fetch(`/api/linkedin-embed?url=${encodeURIComponent(url)}`)
                        const embed: LinkedInEmbedData | null = res.ok ? await res.json() : null
                        const src = embed?.images?.[0]
                        if (live && src) setPhotos((prev) => ({ ...prev, [id]: src }))
                    } catch {}
                })
            },
        })
        return () => {
            live = false
            trigger.kill()
        }
    }, [])

    const src = current ? photos[current] : undefined

    useGSAP(
        () => {
            gsap.to(photo.current, {
                autoAlpha: src ? 1 : 0,
                scale: src ? 1 : 0.92,
                duration: motionOk() ? 0.3 : 0,
                ease: "power3.out",
            })
        },
        { dependencies: [src], scope: root }
    )

    const follow = (e: React.PointerEvent) => {
        const box = root.current?.getBoundingClientRect()
        if (!box || e.pointerType === "touch") return
        gsap.to(photo.current, {
            x: gsap.utils.clamp(0, box.width - 256, e.clientX - box.left + 28),
            y: e.clientY - box.top - 90,
            duration: motionOk() ? 0.5 : 0,
            ease: "power3.out",
        })
    }

    return (
        <Section
            id="hackathons"
            title="Hackathons"
            action={
                <Link href="/hackathons" className="link">
                    Read the posts
                </Link>
            }
        >
            <div ref={root} className="relative" onPointerMove={follow} onPointerLeave={() => setCurrent(null)}>
                <HoverList className="max-md:pt-1">
                    {wins.map((win, i) => (
                        <HoverRow key={win.id} first={i === 0}>
                            <div
                                className="flex items-baseline justify-between gap-4"
                                onPointerEnter={() => setCurrent(win.id)}
                            >
                                <div className="min-w-0">
                                    <h3 className="text-lg leading-snug font-semibold">
                                        <a
                                            href={win.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="after:absolute after:inset-0"
                                        >
                                            {win.hackathon}
                                        </a>
                                    </h3>
                                    {win.organizer && <p className="text-muted-foreground">{win.organizer}</p>}
                                </div>
                                <div className="shrink-0 text-right">
                                    {win.prize && <p className="font-medium">{win.prize}</p>}
                                    <p className="text-muted-foreground tabular-nums">{when(win.date)}</p>
                                </div>
                            </div>
                        </HoverRow>
                    ))}
                </HoverList>
                <div
                    ref={photo}
                    aria-hidden="true"
                    className="pointer-events-none invisible absolute top-0 left-0 z-20 h-44 w-64 overflow-hidden rounded-md border border-line bg-secondary opacity-0"
                >
                    {wins.map(({ id }) =>
                        photos[id] ? (
                            // eslint-disable-next-line @next/next/no-img-element -- LinkedIn CDN, needs no-referrer
                            <img
                                key={id}
                                src={photos[id]}
                                alt=""
                                referrerPolicy="no-referrer"
                                className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${id === current ? "opacity-100" : "opacity-0"}`}
                            />
                        ) : null
                    )}
                </div>
            </div>
        </Section>
    )
}
