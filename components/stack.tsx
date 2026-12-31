import type { IconType } from "react-icons"
import {
    SiDjango,
    SiDocker,
    SiExpress,
    SiGit,
    SiGithub,
    SiGooglecolab,
    SiGraphql,
    SiJavascript,
    SiLangchain,
    SiMongodb,
    SiNextdotjs,
    SiNodedotjs,
    SiPostgresql,
    SiPostman,
    SiPrisma,
    SiPython,
    SiReact,
    SiSupabase,
    SiTailwindcss,
    SiTypescript,
    SiVercel,
} from "react-icons/si"
import { Section } from "@/components/section"

/** Brand colour shows on hover; marks that are black or white keep the text colour. */
type Tool = [name: string, icon: IconType, color?: string]

const stack: { group: string; tools: Tool[] }[] = [
    {
        group: "Languages",
        tools: [
            ["TypeScript", SiTypescript, "#3178c6"],
            ["JavaScript", SiJavascript, "#d9b800"],
            ["Python", SiPython, "#3f7fb5"],
        ],
    },
    {
        group: "Interface",
        tools: [
            ["React", SiReact, "#1fa8cc"],
            ["Next.js", SiNextdotjs],
            ["Tailwind CSS", SiTailwindcss, "#06a5c4"],
        ],
    },
    {
        group: "Server",
        tools: [
            ["Node.js", SiNodedotjs, "#4c9a3f"],
            ["Express", SiExpress],
            ["Django", SiDjango, "#2ba977"],
            ["GraphQL", SiGraphql, "#e10098"],
        ],
    },
    {
        group: "Data",
        tools: [
            ["PostgreSQL", SiPostgresql, "#4a7fc0"],
            ["MongoDB", SiMongodb, "#47a248"],
            ["Prisma", SiPrisma],
            ["Supabase", SiSupabase, "#2fae76"],
        ],
    },
    {
        group: "AI",
        tools: [
            ["LangChain", SiLangchain],
            ["Google Colab", SiGooglecolab, "#f08c00"],
        ],
    },
    {
        group: "Tools",
        tools: [
            ["Git", SiGit, "#f05032"],
            ["GitHub", SiGithub],
            ["Docker", SiDocker, "#2496ed"],
            ["Postman", SiPostman, "#ff6c37"],
            ["Vercel", SiVercel],
        ],
    },
]

export function StackSection() {
    return (
        <Section id="stack" title="Stack">
            <dl className="max-md:pt-2">
                {stack.map(({ group, tools }, i) => (
                    <div
                        key={group}
                        className="relative gap-x-6 px-5 py-4 first:md:pt-[2.125rem] last:md:pb-6 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] md:px-7"
                    >
                        {i > 0 && <span data-rule className="rule" />}
                        <dt className="text-muted-foreground">{group}</dt>
                        <dd className="mt-1.5 sm:mt-0">
                            <ul className="flex flex-wrap gap-x-6 gap-y-2">
                                {tools.map(([name, Icon, color]) => (
                                    <li
                                        key={name}
                                        className="group/tool flex items-center gap-2"
                                        style={{ "--brand": color ?? "currentColor" } as React.CSSProperties}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="size-[1.0625rem] text-muted-foreground transition-[color,transform] duration-200 group-hover/tool:-translate-y-0.5 group-hover/tool:text-(--brand)"
                                        />
                                        {name}
                                    </li>
                                ))}
                            </ul>
                        </dd>
                    </div>
                ))}
            </dl>
        </Section>
    )
}
