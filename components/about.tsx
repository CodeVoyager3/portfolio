import { Section } from "@/components/section"
import { featured } from "@/lib/site"

const out = { target: "_blank", rel: "noopener noreferrer", className: "link font-medium text-foreground" }

export function AboutSection() {
    const [eigenplot, cortex] = featured

    return (
        <Section id="about" title="About">
            <ul className="list-disc space-y-2.5 px-4 py-5 pl-8 text-sm leading-[1.6] text-foreground/80 marker:text-muted-foreground sm:px-6 sm:pl-10">
                <li>
                    I&apos;m Amritesh, a full-stack developer and computer science student in New Delhi. Just a techie who
                    loves to build, break and fix things.
                </li>
                <li>
                    I built <a href={eigenplot.live} {...out}>EigenPlot</a>, a graphing calculator that understands plain
                    words, and <a href={cortex.live} {...out}>CORTEX</a>, which shows what a pull request can break before
                    you merge it.
                </li>
                <li>
                    As a web development intern at{" "}
                    <a href="https://www.plotarmour.in/" {...out}>PlotArmour</a>, I build the APIs and React interfaces for
                    CarXen, an e&#8209;commerce platform for retail and wholesale, tied to a 32&#8209;module ERP console.
                </li>
                <li>
                    Away from the keyboard I play football and follow the Champions League. My favourite player is Mbappé.
                </li>
            </ul>
        </Section>
    )
}
