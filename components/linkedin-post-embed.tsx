"use client"

import { useEffect, useState } from "react"
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Linkedin,
  MessageSquare,
  Trophy,
  X,
} from "lucide-react"
import { AnimatedBadge } from "@/components/motion/animated-badge"
import type { HackathonWin } from "@/lib/hackathons"
import type { LinkedInEmbedData } from "@/lib/linkedin-embed"

function formatDate(iso?: string | null) {
  if (!iso) return null
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function renderFormattedText(text: string) {
  // Highlight hashtags cleanly while preserving line breaks
  const parts = text.split(/(#[a-zA-Z0-9_]+)/g)
  return parts.map((part, i) =>
    part.startsWith("#") ? (
      <span
        key={i}
        className="font-medium text-[#0A66C2] dark:text-[#60a5fa]"
      >
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

export function LinkedInPostEmbed({
  win,
  initialEmbed,
}: {
  win: HackathonWin
  initialEmbed?: LinkedInEmbedData
}) {
  const [embed, setEmbed] = useState<LinkedInEmbedData | null>(
    initialEmbed ?? null
  )
  const [expanded, setExpanded] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (initialEmbed) return
    let cancelled = false
    fetch(`/api/linkedin-embed?url=${encodeURIComponent(win.url)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LinkedInEmbedData | null) => {
        if (!cancelled && data) setEmbed(data)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [win.url, initialEmbed])

  const images = (embed?.images ?? []).filter((src) => !failedImages[src])
  const postText = embed?.text?.trim() || win.headline
  const displayDate = formatDate(win.date ?? embed?.publishedAt)
  const isLongText = postText.length > 210 || postText.split("\n").length > 3
  const visibleImages = images.slice(0, 4)
  const extraCount = images.length > 4 ? images.length - 4 : 0

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null)
      if (e.key === "ArrowRight") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % images.length
        )
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + images.length) % images.length
        )
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [lightboxIndex, images.length])

  return (
    <>
      <article className="w-full overflow-hidden rounded-xl border border-black/10 bg-white transition-colors duration-300 hover:border-black/25 dark:border-white/10 dark:bg-[#0a0a0a] dark:hover:border-white/25">
        {/* Post Author Header */}
        <div className="flex items-center gap-2.5 px-4 pt-4">
          <img
            src="https://github.com/CodeVoyager3.png"
            alt={embed?.authorName || "Amritesh Kumar Rai"}
            referrerPolicy="no-referrer"
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/15"
          />
          <div className="min-w-0 flex-1 leading-tight">
            <div className="flex items-center gap-1.5">
              <p className="truncate text-[13px] font-semibold text-black/85 dark:text-white/90">
                {embed?.authorName || "Amritesh Kumar Rai"}
              </p>
              <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] bg-[#0A66C2] text-white">
                <Linkedin className="h-2.5 w-2.5" aria-hidden="true" />
              </span>
            </div>
            <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
              {win.repost ? "Reposted on LinkedIn" : "LinkedIn post"}
              {displayDate ? ` · ${displayDate}` : ""}
            </p>
          </div>
        </div>

        {/* Post Text */}
            <div className="px-4 pt-3">
              <p
                className={`whitespace-pre-line text-sm leading-relaxed text-black/80 dark:text-white/85 ${
                  !expanded && isLongText ? "line-clamp-4" : ""
                }`}
              >
                {renderFormattedText(postText)}
              </p>
              {isLongText && (
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="mt-1 text-xs font-medium text-neutral-500 transition-colors hover:text-black dark:text-neutral-400 dark:hover:text-white"
                >
                  {expanded ? "Show less" : "...see more"}
                </button>
              )}
            </div>

            {/* Post Photos */}
            {visibleImages.length > 0 && (
              <div className="px-4 pt-3">
                {visibleImages.length === 1 && (
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="group relative block w-full overflow-hidden rounded-lg border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900"
                  >
                    <img
                      src={visibleImages[0]}
                      alt={`${win.hackathon} LinkedIn photo`}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [visibleImages[0]]: true,
                        }))
                      }
                      className="max-h-[340px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </button>
                )}

                {visibleImages.length === 2 && (
                  <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-lg">
                    {visibleImages.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setLightboxIndex(idx)}
                        className="group relative aspect-[4/3] w-full overflow-hidden border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900"
                      >
                        <img
                          src={src}
                          alt={`${win.hackathon} photo ${idx + 1}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [src]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {visibleImages.length === 3 && (
                  <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-lg">
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(0)}
                      className="group relative col-span-2 aspect-[16/9] w-full overflow-hidden border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900"
                    >
                      <img
                        src={visibleImages[0]}
                        alt={`${win.hackathon} photo 1`}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [visibleImages[0]]: true,
                          }))
                        }
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                    </button>
                    {visibleImages.slice(1).map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setLightboxIndex(idx + 1)}
                        className="group relative aspect-[4/3] w-full overflow-hidden border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900"
                      >
                        <img
                          src={src}
                          alt={`${win.hackathon} photo ${idx + 2}`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [src]: true }))
                          }
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {visibleImages.length >= 4 && (
                  <div className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-lg">
                    {visibleImages.map((src, idx) => {
                      const isLastWithMore = idx === 3 && extraCount > 0
                      return (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className="group relative aspect-[4/3] w-full overflow-hidden border border-black/10 bg-neutral-100 dark:border-white/10 dark:bg-neutral-900"
                        >
                          <img
                            src={src}
                            alt={`${win.hackathon} photo ${idx + 1}`}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({
                                ...prev,
                                [src]: true,
                              }))
                            }
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                          {isLastWithMore && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-semibold text-white backdrop-blur-[1px]">
                              +{extraCount}
                            </div>
                          )}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

        {/* Engagement Row (Likes & Comments) */}
        {(embed?.likes !== null || embed?.comments !== null) &&
          (embed?.likes !== undefined || embed?.comments !== undefined) && (
            <div className="flex items-center gap-4 px-4 pt-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              {embed.likes !== null && (
                <span className="inline-flex items-center gap-1">
                  <Heart
                    className="h-3.5 w-3.5 text-rose-500"
                    aria-hidden="true"
                  />
                  {embed.likes.toLocaleString()} likes
                </span>
              )}
              {embed.comments !== null && (
                <span className="inline-flex items-center gap-1">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                  {embed.comments.toLocaleString()} comments
                </span>
              )}
            </div>
          )}

        {/* Hackathon Metadata Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-black/5 bg-black/[0.015] px-4 py-3 dark:border-white/5 dark:bg-white/[0.02]">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Trophy
              className="h-4 w-4 shrink-0 text-[#f6821f]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 leading-tight">
              <h3 className="truncate text-sm font-semibold text-black/85 dark:text-white/90">
                {win.hackathon}
              </h3>
              {win.organizer && (
                <p className="truncate text-[11px] text-neutral-500 dark:text-neutral-400">
                  {win.organizer}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {win.repost ? (
              <AnimatedBadge status="neutral" size="sm" showIcon={false}>
                Repost
              </AnimatedBadge>
            ) : win.prize ? (
              <AnimatedBadge status="success" size="sm" showIcon={false}>
                {win.prize}
              </AnimatedBadge>
            ) : null}
            <a
              href={win.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-neutral-600 transition-colors hover:text-[#f6821f] dark:text-neutral-300"
            >
              View post
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </article>

      {/* Photo Lightbox Modal */}
      {lightboxIndex !== null && images[lightboxIndex] && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${win.hackathon} photo preview`}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close photo preview"
            className="absolute top-4 right-4 rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex(
                  (lightboxIndex - 1 + images.length) % images.length
                )
              }}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <div
            className="relative max-h-[85vh] max-w-4xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[lightboxIndex]}
              alt={`${win.hackathon} photo ${lightboxIndex + 1}`}
              referrerPolicy="no-referrer"
              className="max-h-[85vh] w-auto rounded-xl object-contain shadow-2xl"
            />
            {images.length > 1 && (
              <div className="mt-2 text-center text-xs font-medium text-white/75">
                {lightboxIndex + 1} / {images.length}
              </div>
            )}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxIndex((lightboxIndex + 1) % images.length)
              }}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 rounded-full bg-white/10 p-2.5 text-white transition-colors hover:bg-white/20"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}
    </>
  )
}
