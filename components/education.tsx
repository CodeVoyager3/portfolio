import { HoverList, HoverRow } from "@/components/hover-list"
import { Logo } from "@/components/logo"
import { Section } from "@/components/section"

const schools = [
    {
        name: "Maharaja Agrasen Institute of Technology",
        detail: "B.Tech in Computer Science and Engineering, GGSIPU",
        years: "2024 – 2028",
        href: "https://mait.ac.in/",
        logo: "https://it.mait.ac.in/images/logo_small_trans.png",
    },
    {
        name: "Air Force Bal Bharati School",
        detail: "Secondary and senior secondary, New Delhi",
        years: "2018 – 2024",
        href: "https://www.airforcebalbharatischool.in/",
        logo: "/logos/afbbs.jpg",
    },
]

export function EducationSection() {
    return (
        <Section id="education" title="Education">
            <HoverList className="max-md:pt-1">
                {schools.map(({ name, detail, years, href, logo }, i) => (
                    <HoverRow key={name} first={i === 0}>
                        <div className="flex items-center gap-4">
                            <Logo src={logo} name={name} />
                            <div className="min-w-0 grow sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                                <div>
                                    <h3 className="text-lg leading-snug font-semibold">
                                        <a href={href} target="_blank" rel="noopener noreferrer" className="after:absolute after:inset-0">
                                            {name}
                                        </a>
                                    </h3>
                                    <p className="text-muted-foreground">{detail}</p>
                                </div>
                                <p className="shrink-0 text-muted-foreground tabular-nums">{years}</p>
                            </div>
                        </div>
                    </HoverRow>
                ))}
            </HoverList>
        </Section>
    )
}
