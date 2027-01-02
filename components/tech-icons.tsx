import type { IconType } from "react-icons"
import {
    SiC, SiCplusplus, SiCss3, SiDocker, SiExpress, SiFastapi, SiGit, SiGithub, SiGithubactions, SiHtml5, SiJavascript, SiJetpackcompose, SiKotlin,
    SiLangchain, SiMongodb, SiNextdotjs, SiNodedotjs, SiOnnx, SiPostgresql, SiPostman, SiPrisma, SiPython, SiReact,
    SiRedis, SiSolidity, SiSpringboot, SiSupabase, SiTailwindcss, SiTypescript, SiVercel, SiWebassembly,
} from "react-icons/si"

/** Same skills and order as the résumé. Marks without a colour are black or white, so they follow the text. */
const icons: Record<string, [IconType, string?]> = {
    Python: [SiPython, "#3f7fb5"],
    TypeScript: [SiTypescript, "#3178c6"],
    JavaScript: [SiJavascript, "#e5c100"],
    HTML: [SiHtml5, "#e34f26"],
    CSS: [SiCss3, "#2f7fc4"],
    "C++": [SiCplusplus, "#3f7fc4"],
    C: [SiC, "#7a8fd0"],
    React: [SiReact, "#22a6c9"],
    "Next.js": [SiNextdotjs],
    "Tailwind CSS": [SiTailwindcss, "#06b0cf"],
    WebAssembly: [SiWebassembly, "#7a6cf0"],
    FastAPI: [SiFastapi, "#12a594"],
    "Node.js": [SiNodedotjs, "#5fa04e"],
    Express: [SiExpress],
    Prisma: [SiPrisma],
    PostgreSQL: [SiPostgresql, "#5b8dc9"],
    Supabase: [SiSupabase, "#3ecf8e"],
    MongoDB: [SiMongodb, "#47a248"],
    Redis: [SiRedis, "#ff4438"],
    Git: [SiGit, "#f05032"],
    GitHub: [SiGithub],
    Docker: [SiDocker, "#2496ed"],
    "GitHub Actions": [SiGithubactions, "#2f8bff"],
    Vercel: [SiVercel],
    Postman: [SiPostman, "#ff6c37"],
    LangChain: [SiLangchain],
    "ONNX Runtime": [SiOnnx, "#8a8f98"],
}

export const skills = Object.keys(icons)

/** Used in team projects, but not claimed as skills. */
const projectIcons: typeof icons = {
    Kotlin: [SiKotlin, "#8b5cf6"],
    "Jetpack Compose": [SiJetpackcompose, "#4285f4"],
    "Spring Boot": [SiSpringboot, "#6db33f"],
    Solidity: [SiSolidity],
}

export function TechIcon({ name }: { name: string }) {
    const entry = icons[name] ?? projectIcons[name]
    if (!entry) return null
    const [Icon, color] = entry
    return <Icon aria-hidden="true" className="size-3 shrink-0" style={color ? { color } : undefined} />
}
