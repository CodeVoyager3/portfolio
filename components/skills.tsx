import { Section } from "@/components/section"
import { skills, TechIcon } from "@/components/tech-icons"
import { Tag } from "@/components/ui-bits"

export function SkillsSection() {
    return (
        <Section id="skills" title="Skills">
            <ul className="flex flex-wrap gap-2 px-4 py-5 sm:px-6">
                {skills.map((name) => (
                    <li key={name}>
                        <Tag icon={<TechIcon name={name} />} className="transition-colors hover:border-foreground/30">
                            {name}
                        </Tag>
                    </li>
                ))}
            </ul>
        </Section>
    )
}
