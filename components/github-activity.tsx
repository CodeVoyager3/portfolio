"use client"

import { useEffect, useState } from "react"
import { BlurFade } from "@/components/motion/animated-group"
import { SectionHeading } from "@/components/ui/section-heading"
import { PipRocketSticker } from "@/components/sticker-decor"
import { GraphActivity, type ActivityDay } from "@/components/graph-activity"

interface ContributionDay extends ActivityDay {
  level?: number
}

export function GitHubActivitySection({ username = "CodeVoyager3" }: { username?: string }) {
  const [days, setDays] = useState<ContributionDay[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchContributions = async () => {
      try {
        setLoading(true)
        const now = new Date()
        const currentYear = now.getFullYear()
        const lastYear = currentYear - 1

        const [responseLast, responseCurrent] = await Promise.all([
          fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${lastYear}`),
          fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=${currentYear}`),
        ])

        if (!responseLast.ok || !responseCurrent.ok) {
          throw new Error("Failed to fetch contributions")
        }

        const dataLast = await responseLast.json()
        const dataCurrent = await responseCurrent.json()

        const cutoffDate = new Date(now)
        cutoffDate.setFullYear(cutoffDate.getFullYear() - 1)

        const combined = [
          ...(dataLast.contributions ?? []),
          ...(dataCurrent.contributions ?? []),
        ] as ContributionDay[]

        const allContributions = combined.filter((day) => {
          const d = new Date(`${day.date}T00:00:00Z`)
          return d >= cutoffDate && d <= now
        })

        setDays(allContributions)
        setError(null)
      } catch (err) {
        setError("Failed to load GitHub activity")
        console.error("Error fetching GitHub contributions:", err)
      } finally {
        setLoading(false)
      }
    }

    fetchContributions()
  }, [username])

  if (loading) {
    return (
      <section className="w-full mb-16">
        <BlurFade delay={0}>
          <SectionHeading eyebrow="05" title="GitHub Activity" />
          <div className="bg-white dark:bg-[#0a0a0a] border border-black/10 dark:border-white/10 rounded-xl p-4 sm:p-6 overflow-hidden">
            <div className="h-4 w-36 bg-neutral-200 dark:bg-neutral-800 rounded animate-pulse mb-4" />
            <div className="overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
              <div className="min-w-[680px] md:min-w-0 w-full">
                <div className="grid grid-cols-[repeat(53,1fr)] gap-[2px]">
                  {Array.from({ length: 53 }).map((_, weekIndex) => (
                    <div key={weekIndex} className="flex flex-col gap-[2px]">
                      {Array.from({ length: 7 }).map((_, dayIndex) => (
                        <div
                          key={dayIndex}
                          className="aspect-square w-full rounded-[2px] bg-neutral-200 dark:bg-neutral-800 animate-pulse"
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </BlurFade>
      </section>
    )
  }

  if (error) {
    return (
      <section className="w-full mb-16">
        <BlurFade delay={0}>
          <SectionHeading eyebrow="05" title="GitHub Activity" />
          <div className="bg-white dark:bg-[#0a0a0a] border border-black/10 dark:border-white/10 rounded-xl p-6">
            <p className="text-neutral-500 dark:text-neutral-400 text-center">{error}</p>
          </div>
        </BlurFade>
      </section>
    )
  }

  const nonZeroCounts = days
    .map((d) => d.count)
    .filter((c) => c > 0)
    .sort((a, b) => a - b)
  const p90 =
    nonZeroCounts.length > 0
      ? nonZeroCounts[Math.floor(nonZeroCounts.length * 0.9)]
      : 8
  const scaleMax = Math.max(6, Math.min(p90, 16))

  return (
    <section className="w-full mb-16">
      <BlurFade delay={0}>
        <div className="relative">
          <PipRocketSticker
            size={48}
            peel
            className="absolute -top-5 right-0 sm:-top-6 sm:-right-6 rotate-12 z-20 sm:scale-125 origin-bottom-left"
            aria-label="Rocket sticker"
          />
          <SectionHeading eyebrow="05" title="GitHub Activity" />
        </div>

        <GraphActivity title="COMMITS" days={days} max={scaleMax} palette="multi" />
      </BlurFade>
    </section>
  )
}
