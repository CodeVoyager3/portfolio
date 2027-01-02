import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { FaGithub } from "react-icons/fa6"
import { DemoVideo } from "@/components/demo-video"
import { Section } from "@/components/section"
import { TechIcon } from "@/components/tech-icons"
import { Tag } from "@/components/ui-bits"
import { featured } from "@/lib/site"

const out = { target: "_blank", rel: "noopener noreferrer" }
export const pill =
    "inline-flex h-6 items-center gap-1 rounded-md border border-line px-1.5 text-xs font-medium transition-colors hover:border-foreground/30 hover:bg-secondary"

/** A demo on the pixel sky. Its video and poster are public/projects/<id>. */
export function DemoFrame({ id, name, demo }: { id: string; name: string; demo: string }) {
    return (
        <div className="relative overflow-hidden rounded-lg border border-line bg-[url(/projects/sky-day.png)] bg-cover bg-center px-5 py-4 dark:bg-[url(/projects/sky-night.png)]">
            <DemoVideo src={`/projects/${id}.mp4`} poster={`/projects/${id}.webp`} name={name} label={demo} />
        </div>
    )
}

export function TechTags({ tech }: { tech: readonly string[] }) {
    return (
        <ul className="mt-3 flex flex-wrap gap-1.5">
            {tech.map((t) => (
                <li key={t}>
                    <Tag icon={<TechIcon name={t} />} className="h-[1.375rem] px-1.5 text-[0.6875rem]">
                        {t}
                    </Tag>
                </li>
            ))}
        </ul>
    )
}

export function FeaturedProjects() {
    return (
        <div className="grid sm:grid-cols-2">
            {featured.map(({ id, name, summary, live, code, demo, tech }) => (
                <article key={id} className="group border-line p-4 max-sm:not-first:border-t sm:not-first:border-l">
                    <DemoFrame id={id} name={name} demo={demo} />
                    <div className="mt-3 flex items-center justify-between gap-3">
                        <h3 className="text-[0.9375rem] font-semibold tracking-tight">
                            <a href={live} {...out} className="link decoration-transparent">
                                {name}
                            </a>
                        </h3>
                        <div className="flex gap-1.5">
                            <a href={live} {...out} className={pill} aria-label={`${name}, live site`}>
                                Live
                            </a>
                            <a href={code} {...out} className={pill} aria-label={`${name}, code on GitHub`}>
                                <FaGithub className="size-3" aria-hidden="true" />
                                Code
                            </a>
                        </div>
                    </div>
                    <p className="mt-1.5 text-[0.8125rem] leading-[1.55] text-muted-foreground">{summary}</p>
                    <TechTags tech={tech} />
                </article>
            ))}
        </div>
    )
}

export function ProjectsSection() {
    return (
        <Section id="projects" title="Projects">
            <FeaturedProjects />
            <Link
                href="/projects"
                className="group flex h-11 items-center justify-center gap-1.5 border-t border-line text-[0.8125rem] font-medium transition-colors hover:bg-secondary"
            >
                See all projects
                <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
        </Section>
    )
}
