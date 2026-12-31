"use client"

import { useEffect, useState } from "react"
import { GraphActivity, type ActivityDay } from "@/components/graph-activity"
import { Section } from "@/components/section"
import { site, socials } from "@/lib/site"

interface ContributionDay extends ActivityDay {
  level?: number
}

export function GitHubActivitySection({ username = site.githubUser }: { username?: string }) {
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
    <Section
      id="github"
      title="GitHub"
      action={
        <a href={socials[0].href} target="_blank" rel="noopener noreferrer" className="link">
          @{username}
        </a>
      }
    >
      {/* Fixed height, so the page below does not jump when the year loads. */}
      <div className="flex min-h-[13.5rem] flex-col justify-center px-5 py-5 md:px-7" aria-busy={loading}>
        {error ? (
          <p className="text-muted-foreground">The contribution graph isn&apos;t loading right now.</p>
        ) : (
          !loading && (
            <GraphActivity
              days={days}
              max={scaleMax}
              palette="multi"
              frame="none"
              caption={`${days.reduce((sum, d) => sum + d.count, 0).toLocaleString("en-US")} contributions in the last year`}
              className="text-[0.8125rem]"
            />
          )
        )}
      </div>
    </Section>
  )
}
