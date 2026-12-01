export interface LinkedInEmbedData {
  url: string
  activityId: string | null
  authorName: string
  text: string | null
  images: string[]
  likes: number | null
  comments: number | null
  publishedAt: string | null
  fetchedAt: string
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&nbsp;/g, " ")
}

function htmlFragmentToText(fragment: string): string {
  return decodeHtmlEntities(
    fragment
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n")
      .replace(/<[^>]+>/g, "")
  )
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

export function extractLinkedInActivityId(url: string): string | null {
  const match = url.match(/activity[:-](\d{15,25})/)
  return match?.[1] ?? null
}

export function isValidLinkedInPostUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "www.linkedin.com" || parsed.hostname === "linkedin.com") &&
      (parsed.pathname.startsWith("/posts/") || parsed.pathname.startsWith("/feed/update/"))
    )
  } catch {
    return false
  }
}

function getMetaContent(html: string, property: string): string | null {
  const regex = new RegExp(
    `<meta[^>]+(?:property|name)=["']${property}["'][^>]+content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${property}["']`,
    "i"
  )
  const match = html.match(regex)
  const raw = match?.[1] ?? match?.[2] ?? null
  return raw ? decodeHtmlEntities(raw).trim() : null
}

function extractFeedImages(html: string, ogImage: string | null = null): string[] {
  const matches = [
    ...html.matchAll(
      /https:\/\/media\.licdn\.com\/dms\/image\/[^"'\s<>]+feedshare[^"'\s<>]+/g
    ),
  ].map((m) => decodeHtmlEntities(m[0]))

  const unique: string[] = []
  const seenKeys = new Set<string>()

  for (const img of matches) {
    const assetKey = img.split("/feedshare-")[1]?.split("/")[1] ?? img
    if (!seenKeys.has(assetKey)) {
      seenKeys.add(assetKey)
      unique.push(img)
    }
  }

  if (
    unique.length === 0 &&
    ogImage &&
    ogImage.includes("media.licdn.com/dms/image/") &&
    !ogImage.includes("profile-displayphoto")
  ) {
    unique.push(ogImage)
  }

  return unique
}

function parseFromEmbedHtml(html: string): {
  text: string | null
  images: string[]
  likes: number | null
  comments: number | null
} {
  // Prefer main post commentary if present, otherwise first attributed-text-segment-list__content
  const commentaryMatch =
    html.match(
      /<p[^>]*data-test-id="main-feed-activity-card__commentary"[^>]*>([\s\S]*?)<\/p>/i
    ) ??
    html.match(
      /<p[^>]*attributed-text-segment-list__content[^>]*>([\s\S]*?)<\/p>/i
    )

  const text = commentaryMatch?.[1]
    ? htmlFragmentToText(commentaryMatch[1])
    : null

  const images = extractFeedImages(html)

  const reactionsMatch = html.match(/data-num-reactions="(\d+)"/)
  const commentsMatch = html.match(/data-num-comments="(\d+)"/)

  return {
    text: text && text.length > 0 ? text : null,
    images,
    likes: reactionsMatch ? Number(reactionsMatch[1]) : null,
    comments: commentsMatch ? Number(commentsMatch[1]) : null,
  }
}

function parseEngagementFromTitle(title: string | null): {
  likes: number | null
  comments: number | null
} {
  if (!title) return { likes: null, comments: null }
  const likesMatch = title.match(/(\d[\d,]*)\s+like/i)
  const commentsMatch = title.match(/(\d[\d,]*)\s+comment/i)
  return {
    likes: likesMatch ? Number(likesMatch[1].replace(/,/g, "")) : null,
    comments: commentsMatch ? Number(commentsMatch[1].replace(/,/g, "")) : null,
  }
}

export async function fetchLinkedInPostEmbed(
  url: string
): Promise<LinkedInEmbedData> {
  const activityId = extractLinkedInActivityId(url)

  const fallback: LinkedInEmbedData = {
    url,
    activityId,
    authorName: "Amritesh Kumar Rai",
    text: null,
    images: [],
    likes: null,
    comments: null,
    publishedAt: null,
    fetchedAt: new Date().toISOString(),
  }

  if (!isValidLinkedInPostUrl(url)) {
    return fallback
  }

  try {
    const embedEndpoint = activityId
      ? `https://www.linkedin.com/embed/feed/update/urn:li:activity:${activityId}`
      : null

    const [embedRes, pageRes] = await Promise.all([
      embedEndpoint
        ? fetch(embedEndpoint, {
            headers: {
              "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
              "Accept-Language": "en-US,en;q=0.9",
            },
            next: { revalidate: 3600 },
          }).catch(() => null)
        : Promise.resolve(null),
      fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
          "Accept-Language": "en-US,en;q=0.9",
        },
        next: { revalidate: 3600 },
      }).catch(() => null),
    ])

    let embedParsed: ReturnType<typeof parseFromEmbedHtml> = {
      text: null,
      images: [],
      likes: null,
      comments: null,
    }

    if (embedRes && embedRes.ok) {
      const embedHtml = await embedRes.text()
      embedParsed = parseFromEmbedHtml(embedHtml)
    }

    let pageText: string | null = null
    let pageImages: string[] = []
    let pageLikes: number | null = null
    let pageComments: number | null = null
    let publishedAt: string | null = null
    let authorName = "Amritesh Kumar Rai"

    if (pageRes && pageRes.ok) {
      const html = await pageRes.text()
      const ogTitle = getMetaContent(html, "og:title")
      const ogDesc = getMetaContent(html, "og:description")
      const ogImage = getMetaContent(html, "og:image")

      const ldMatch = html.match(
        /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
      )
      if (ldMatch?.[1]) {
        try {
          const ld = JSON.parse(ldMatch[1])
          if (typeof ld.datePublished === "string") {
            publishedAt = ld.datePublished
          }
          if (typeof ld.author?.name === "string") {
            authorName = ld.author.name
          }
          if (typeof ld.articleBody === "string" && ld.articleBody.trim()) {
            pageText = decodeHtmlEntities(ld.articleBody.trim())
          }
        } catch {
          // Ignore malformed JSON-LD
        }
      }

      const isGenericAuthPrompt =
        !ogDesc ||
        ogDesc.toLowerCase().startsWith("sign in or join now") ||
        ogDesc.toLowerCase().includes("join linkedin")

      if (!pageText && !isGenericAuthPrompt) {
        pageText = ogDesc
      }

      pageImages = extractFeedImages(html, ogImage)
      const engagement = parseEngagementFromTitle(ogTitle)
      pageLikes = engagement.likes
      pageComments = engagement.comments
    }

    return {
      url,
      activityId,
      authorName,
      text: embedParsed.text ?? pageText,
      images: embedParsed.images.length > 0 ? embedParsed.images : pageImages,
      likes: embedParsed.likes ?? pageLikes,
      comments: embedParsed.comments ?? pageComments,
      publishedAt,
      fetchedAt: new Date().toISOString(),
    }
  } catch {
    return fallback
  }
}

export async function fetchLinkedInEmbedsForUrls(
  urls: string[]
): Promise<Record<string, LinkedInEmbedData>> {
  const results = await Promise.all(
    urls.map(async (url) => [url, await fetchLinkedInPostEmbed(url)] as const)
  )
  return Object.fromEntries(results)
}
