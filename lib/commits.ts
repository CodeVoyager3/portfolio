/** Public commits by day, for the contribution graph. */

export interface Commit {
    sha: string
    message: string
    repo: string
    url: string
}

export type CommitsByDay = Record<string, Commit[]>

export interface Day {
    date: string
    count: number
    /** 0 for nothing, then 1 to 4. */
    level: number
}

/**
 * Shades each day by where it ranks among the year's active days, a quarter to each
 * step. GitHub measures against the busiest day, so one huge day makes the rest look idle.
 */
export function shade(days: Pick<Day, "date" | "count">[]): Day[] {
    const active = days.map((d) => d.count).filter((n) => n > 0).sort((a, b) => a - b)
    const steps = [0.25, 0.5, 0.75].map((q) => active[Math.floor(active.length * q)])
    return days.map(({ date, count }) => ({ date, count, level: count === 0 ? 0 : 1 + steps.filter((step) => count >= step).length }))
}

interface SearchItem {
    sha: string
    html_url: string
    commit: { message: string; author: { date: string } }
    repository: { name: string; private: boolean }
}

const PER_PAGE = 100
/** GitHub's search stops at 1,000 results. */
const MAX_PAGES = 10

const shiftDay = (day: string, by: number) => {
    const date = new Date(`${day}T00:00:00Z`)
    date.setUTCDate(date.getUTCDate() + by)
    return date.toISOString().slice(0, 10)
}

/** A month the graph can show: this one, or one of the twelve before it. */
export function isGraphMonth(month: string | null, now = new Date()): month is string {
    if (!month || !/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return false
    const [y, m] = month.split("-").map(Number)
    const ago = (now.getUTCFullYear() - y) * 12 + now.getUTCMonth() + 1 - m
    // A day of slack: it can already be next month where the visitor or the commit is.
    return ago >= -1 && ago <= 13
}

/**
 * GitHub files a commit under the day on the author's own clock, which is the
 * date part of `author.date` as written, before its UTC offset.
 */
export function groupByDay(items: SearchItem[], month: string): CommitsByDay {
    const days: CommitsByDay = {}
    const seen = new Set<string>()
    for (const { sha, html_url, commit, repository } of items) {
        const day = commit.author.date.slice(0, 10)
        // The query already asks for public repositories. This is the second lock.
        if (repository.private || seen.has(sha) || !day.startsWith(month)) continue
        seen.add(sha)
        ;(days[day] ??= []).push({
            sha,
            message: commit.message.split("\n")[0].slice(0, 140),
            repo: repository.name,
            url: html_url,
        })
    }
    return days
}

export async function getCommits(user: string, month: string): Promise<CommitsByDay> {
    const [y, m] = month.split("-").map(Number)
    const first = `${month}-01`
    const last = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10)
    // The search works in UTC, so look a day further each side and sort it out after.
    const query = `author:${user} author-date:${shiftDay(first, -1)}..${shiftDay(last, 1)} merge:false is:public`
    const settled = last < shiftDay(new Date().toISOString().slice(0, 10), -2)

    const items: SearchItem[] = []
    for (let page = 1; page <= MAX_PAGES; page++) {
        const params = new URLSearchParams({ q: query, sort: "author-date", order: "desc", per_page: String(PER_PAGE), page: String(page) })
        const res = await fetch(`https://api.github.com/search/commits?${params}`, {
            headers: {
                Accept: "application/vnd.github+json",
                "User-Agent": "portfolio",
                ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
            },
            // Shared by every visitor. A past month hardly changes.
            next: { revalidate: settled ? 86_400 : 900 },
        })
        if (!res.ok) throw new Error(`GitHub commit search answered ${res.status}`)
        const data: { total_count: number; items: SearchItem[] } = await res.json()
        items.push(...data.items)
        if (data.items.length < PER_PAGE || items.length >= data.total_count) break
    }
    return groupByDay(items, month)
}
