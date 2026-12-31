import { ArrowUpRight, Star } from "lucide-react"
import { HoverRow } from "@/components/hover-list"
import type { GitHubProject } from "@/types"

const out = { target: "_blank", rel: "noopener noreferrer" }

/** The row opens the live site when there is one, otherwise the code. */
export function ProjectRow({ project, first }: { project: GitHubProject; first?: boolean }) {
    const { name, description, url, homepage, language, topics, stars } = project
    const live = homepage && /^https?:\/\//.test(homepage) ? homepage : null
    const tags = [language, ...topics.filter((t) => t.toLowerCase() !== language.toLowerCase())]
        .filter(Boolean)
        .slice(0, 4)

    return (
        <HoverRow first={first}>
            <div className="flex items-baseline justify-between gap-4">
                <h3 className="min-w-0 text-[1.375rem] leading-tight font-semibold tracking-[-0.01em] break-words">
                    <a href={live ?? url} {...out} className="after:absolute after:inset-0">
                        {name}
                    </a>
                    <ArrowUpRight
                        aria-hidden="true"
                        className="ml-1 inline size-5 -translate-x-1 translate-y-1 text-muted-foreground opacity-0 transition duration-300 group-focus-within:translate-0 group-focus-within:opacity-100 group-hover:translate-0 group-hover:opacity-100"
                    />
                </h3>
                <div className="relative z-10 flex shrink-0 gap-4">
                    {live && (
                        <a href={live} {...out} className="link" aria-label={`${name}, live site`}>
                            Live
                        </a>
                    )}
                    <a href={url} {...out} className="link" aria-label={`${name}, code on GitHub`}>
                        Code
                    </a>
                </div>
            </div>
            {description && (
                <p className="mt-1.5 line-clamp-2 max-w-[38rem] leading-[1.55] text-muted-foreground">{description}</p>
            )}
            {(tags.length > 0 || stars > 0) && (
                <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.9375rem]">
                    {tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                    ))}
                    {stars > 0 && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground tabular-nums">
                            <Star className="size-3.5" aria-hidden="true" />
                            {stars}
                            <span className="sr-only">stars</span>
                        </span>
                    )}
                </p>
            )}
        </HoverRow>
    )
}
