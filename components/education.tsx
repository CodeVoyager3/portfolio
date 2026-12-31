import { Entry } from "@/components/entry"
import { Section } from "@/components/section"

export function EducationSection() {
    return (
        <Section id="education" title="Education">
            <Entry
                logo="https://it.mait.ac.in/images/logo_small_trans.png"
                name="Maharaja Agrasen Institute of Technology"
                href="https://mait.ac.in/"
                detail="B.Tech in Computer Science and Engineering, GGSIPU"
                when="2024 – 2028"
            />
            <Entry
                logo="/logos/afbbs.jpg"
                name="Air Force Bal Bharati School"
                href="https://www.airforcebalbharatischool.in/"
                detail="Secondary and senior secondary, New Delhi"
                when="2018 – 2024"
            />
        </Section>
    )
}
