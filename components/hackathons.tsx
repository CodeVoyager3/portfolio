"use client"

import { useRouter } from "next/navigation"
import { BlurFade } from "@/components/motion/animated-group"
import { ExpandingArrowButton } from "@/components/motion/expanding-arrow-button"
import { SectionHeading } from "@/components/ui/section-heading"
import { LinkedInPostEmbed } from "@/components/linkedin-post-embed"
import { hackathonWins, type HackathonWin } from "@/lib/hackathons"
import type { LinkedInEmbedData } from "@/lib/linkedin-embed"

export function HackathonCard({
    win,
    initialEmbed,
}: {
    win: HackathonWin
    initialEmbed?: LinkedInEmbedData
}) {
    return <LinkedInPostEmbed win={win} initialEmbed={initialEmbed} />
}

export function HackathonsSection({
    embeds,
}: {
    embeds?: Record<string, LinkedInEmbedData>
}) {
    const router = useRouter()
    const featured = hackathonWins.slice(0, 2)

    return (
        <section className="w-full mb-16">
            <BlurFade delay={0}>
                <SectionHeading eyebrow="04" title="Hackathon Wins" />
            </BlurFade>

            <BlurFade delay={0.1}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start w-full">
                    {featured.map((win) => (
                        <HackathonCard
                            key={win.id}
                            win={win}
                            initialEmbed={embeds?.[win.url]}
                        />
                    ))}
                </div>
            </BlurFade>

            <BlurFade delay={0.2}>
                <div className="mt-6 flex justify-center">
                    <ExpandingArrowButton
                        className="mx-auto h-11 min-w-0 rounded-full bg-black/5 dark:bg-white/10 text-neutral-700 dark:text-neutral-200 hover:bg-black/10 dark:hover:bg-white/15 focus-visible:ring-orange-400"
                        accentClassName="bg-[#f6821f] text-white"
                        labelClassName="text-sm font-medium"
                        onClick={() => router.push("/hackathons")}
                    >
                        See all hackathon wins
                    </ExpandingArrowButton>
                </div>
            </BlurFade>
        </section>
    )
}
