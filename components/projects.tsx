import Link from "next/link"
import { HoverList } from "@/components/hover-list"
import { NoProjects } from "@/components/projects-empty"
import { ProjectRow } from "@/components/project-row"
import { Section } from "@/components/section"
import { DataService } from "@/lib/data-service"

export async function ProjectsSection() {
    const projects = await DataService.getFeaturedProjects()

    return (
        <Section
            id="projects"
            title="Projects"
            action={
                <Link href="/projects" className="link">
                    See all projects
                </Link>
            }
        >
            {projects.length > 0 ? (
                <HoverList className="max-md:pt-1">
                    {projects.map((project, i) => (
                        <ProjectRow key={project.repoId} project={project} first={i === 0} />
                    ))}
                </HoverList>
            ) : (
                <NoProjects />
            )}
        </Section>
    )
}

/** Holds roughly four rows of space while the list streams in. */
export function ProjectsPending() {
    return (
        <Section id="projects" title="Projects">
            <p className="min-h-[36rem] px-5 py-8 text-muted-foreground md:px-7">Loading projects</p>
        </Section>
    )
}
