import { FaGithub } from "react-icons/fa6"
import { DemoFrame, FeaturedProjects, pill, TechTags } from "@/components/projects"
import { Section } from "@/components/section"
import { teamProjects } from "@/lib/site"

export function ProjectsIndex() {
    return (
        <>
            <Section as="h1" id="all-projects" title="Projects">
                <FeaturedProjects />
            </Section>
            <Section id="team-projects" title="Built in a team">
                {teamProjects.map(({ id, name, event, summary, tech, code, demo }) => (
                    <article
                        key={id}
                        className={`group border-line not-first:border-t ${demo ? "p-4 sm:grid sm:grid-cols-2 sm:items-center sm:gap-6" : "px-4 py-5 sm:px-6"}`}
                    >
                        {demo && <DemoFrame id={id} name={name} demo={demo} />}
                        <div className={demo ? "max-sm:mt-3 sm:pr-2" : ""}>
                            <div className="flex items-center justify-between gap-3">
                                <h3 className="text-[0.9375rem] font-semibold tracking-tight">{name}</h3>
                                {code && (
                                    <a href={code} target="_blank" rel="noopener noreferrer" className={pill} aria-label={`${name}, code on GitHub`}>
                                        <FaGithub className="size-3" aria-hidden="true" />
                                        Code
                                    </a>
                                )}
                            </div>
                            <p className="mt-0.5 font-mono text-xs text-muted-foreground">{event}</p>
                            <p className="mt-2 max-w-[38rem] text-[0.8125rem] leading-[1.55] text-muted-foreground">{summary}</p>
                            <TechTags tech={tech} />
                        </div>
                    </article>
                ))}
            </Section>
        </>
    )
}
