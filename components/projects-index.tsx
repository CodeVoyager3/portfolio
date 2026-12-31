"use client"

import { useState } from "react"
import { HoverList } from "@/components/hover-list"
import { ProjectRow } from "@/components/project-row"
import { NoProjects } from "@/components/projects-empty"
import { Section } from "@/components/section"
import type { GitHubProject } from "@/types"
import { cn } from "@/lib/utils"

export function ProjectsIndex({ projects }: { projects: GitHubProject[] }) {
    const [pinnedOnly, setPinnedOnly] = useState(false)
    const pinned = projects.filter((p) => p.pinned)
    const shown = pinnedOnly ? pinned : projects

    const filters = [
        { label: "All", count: projects.length, value: false },
        { label: "Pinned", count: pinned.length, value: true },
    ]

    return (
        <Section
            as="h1"
            id="all-projects"
            title="Projects"
            action={
                pinned.length > 0 && pinned.length < projects.length ? (
                    <div role="group" aria-label="Filter projects" className="flex gap-4 md:flex-col md:gap-1.5">
                        {filters.map(({ label, count, value }) => (
                            <button
                                key={label}
                                type="button"
                                aria-pressed={pinnedOnly === value}
                                onClick={() => setPinnedOnly(value)}
                                className={cn(
                                    "flex items-baseline gap-2 py-1 text-left transition-colors",
                                    pinnedOnly === value
                                        ? "text-foreground"
                                        : "text-muted-foreground hover:text-foreground"
                                )}
                            >
                                <span
                                    className={cn(
                                        "decoration-primary decoration-2 underline-offset-[0.3em]",
                                        pinnedOnly === value && "underline"
                                    )}
                                >
                                    {label}
                                </span>
                                <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
                            </button>
                        ))}
                    </div>
                ) : undefined
            }
        >
            {shown.length > 0 ? (
                <HoverList className="max-md:pt-1">
                    {shown.map((project, i) => (
                        <ProjectRow key={project.repoId} project={project} first={i === 0} />
                    ))}
                </HoverList>
            ) : (
                <NoProjects />
            )}
        </Section>
    )
}
