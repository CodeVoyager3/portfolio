import { ArrowUpRight, Star } from "lucide-react"
import { FeaturedProjects } from "@/components/projects"
import { Section } from "@/components/section"
import { featured, socials } from "@/lib/site"
import type { GitHubProject } from "@/types"

const isFeatured = (name: string) => featured.some((p) => p.repo.toLowerCase() === name.toLowerCase())

export function ProjectsIndex({ projects }: { projects: GitHubProject[] }) {
    const rest = projects.filter((p) => !isFeatured(p.name))

    return (
        <>
            <Section as="h1" id="all-projects" title="Projects">
                <FeaturedProjects />
            </Section>
            <Section
                id="more-projects"
                title="More on GitHub"
                action={
                    <a href={socials[0].href} target="_blank" rel="noopener noreferrer" className="link">
                        Profile
                    </a>
                }
            >
                {rest.length > 0 ? (
                    <ul>
                        {rest.map(({ repoId, name, description, homepage, url, language, stars }) => (
                            <li key={repoId} className="group relative border-line px-4 py-3.5 transition-colors not-first:border-t hover:bg-secondary/60 sm:px-6">
                                <div className="flex items-baseline justify-between gap-4">
                                    <h3 className="min-w-0 text-sm font-medium break-words">
                                        <a href={/^https?:\/\//.test(homepage) ? homepage : url} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
                                            {name}
                                        </a>
                                        <ArrowUpRight className="ml-1 inline size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                                    </h3>
                                    <p className="flex shrink-0 items-center gap-3 font-mono text-xs text-muted-foreground">
                                        {stars > 0 && (
                                            <span className="inline-flex items-center gap-1">
                                                <Star className="size-3" aria-hidden="true" />
                                                {stars}
                                                <span className="sr-only">stars</span>
                                            </span>
                                        )}
                                        {language}
                                    </p>
                                </div>
                                {description && <p className="mt-0.5 line-clamp-2 text-[0.8125rem] leading-[1.55] text-muted-foreground">{description}</p>}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="px-4 py-5 text-sm text-muted-foreground sm:px-6">
                        The rest of the list isn&apos;t loading right now. Everything is on{" "}
                        <a href={socials[0].href} target="_blank" rel="noopener noreferrer" className="link text-foreground">
                            my GitHub
                        </a>
                        .
                    </p>
                )}
            </Section>
        </>
    )
}
