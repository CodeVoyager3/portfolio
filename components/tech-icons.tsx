import type { IconType } from "react-icons"
import {
    SiCplusplus, SiDjango, SiDocker, SiExpress, SiGit, SiGithub, SiGooglecolab, SiGraphql, SiJavascript,
    SiLangchain, SiMongodb, SiNextdotjs, SiNodedotjs, SiPostgresql, SiPostman, SiPrisma, SiPython, SiReact,
    SiSupabase, SiTailwindcss, SiTypescript, SiVercel, SiWebassembly,
} from "react-icons/si"

/** Marks without a colour are black or white, so they follow the text. */
const icons: Record<string, [IconType, string?]> = {
    TypeScript: [SiTypescript, "#3178c6"],
    JavaScript: [SiJavascript, "#e5c100"],
    Python: [SiPython, "#3f7fb5"],
    "C++": [SiCplusplus, "#3f7fc4"],
    React: [SiReact, "#22a6c9"],
    "Next.js": [SiNextdotjs],
    "Tailwind CSS": [SiTailwindcss, "#06b0cf"],
    "Node.js": [SiNodedotjs, "#5fa04e"],
    Express: [SiExpress],
    Django: [SiDjango, "#2ba977"],
    GraphQL: [SiGraphql, "#e535ab"],
    WebAssembly: [SiWebassembly, "#7a6cf0"],
    PostgreSQL: [SiPostgresql, "#5b8dc9"],
    MongoDB: [SiMongodb, "#47a248"],
    Prisma: [SiPrisma],
    Supabase: [SiSupabase, "#3ecf8e"],
    LangChain: [SiLangchain],
    "Google Colab": [SiGooglecolab, "#f9ab00"],
    Git: [SiGit, "#f05032"],
    GitHub: [SiGithub],
    Docker: [SiDocker, "#2496ed"],
    Postman: [SiPostman, "#ff6c37"],
    Vercel: [SiVercel],
}

export const skills = Object.keys(icons)

export function TechIcon({ name }: { name: string }) {
    const entry = icons[name]
    if (!entry) return null
    const [Icon, color] = entry
    return <Icon aria-hidden="true" className="size-3 shrink-0" style={color ? { color } : undefined} />
}
