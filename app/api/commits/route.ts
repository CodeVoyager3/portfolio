import { NextResponse, type NextRequest } from "next/server"
import { getCommits, isGraphMonth } from "@/lib/commits"
import { site } from "@/lib/site"

/** GET /api/commits?month=2026-12 → { "2026-12-01": [{ sha, message, repo, url }] } */
export async function GET(request: NextRequest) {
    const month = request.nextUrl.searchParams.get("month")
    if (!isGraphMonth(month)) {
        return NextResponse.json({ error: "Ask for a month from the last year, like 2026-12." }, { status: 400 })
    }
    try {
        return NextResponse.json(await getCommits(site.githubUser, month), {
            headers: { "Cache-Control": "public, max-age=300, s-maxage=900, stale-while-revalidate=86400" },
        })
    } catch (error) {
        console.error("Commits failed:", error)
        return NextResponse.json({ error: "GitHub is not answering right now." }, { status: 502, headers: { "Cache-Control": "no-store" } })
    }
}
