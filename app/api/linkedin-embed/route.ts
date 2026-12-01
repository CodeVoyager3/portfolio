import { NextRequest, NextResponse } from "next/server"
import {
  fetchLinkedInPostEmbed,
  isValidLinkedInPostUrl,
} from "@/lib/linkedin-embed"

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get("url")

  if (!url || !isValidLinkedInPostUrl(url)) {
    return NextResponse.json(
      { error: "A valid LinkedIn post URL is required." },
      { status: 400 }
    )
  }

  const data = await fetchLinkedInPostEmbed(url)

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  })
}
