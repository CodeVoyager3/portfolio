import { Logo } from "@/components/logo"
import { Section } from "@/components/section"

const work = [
    {
        title: "Storefront",
        body: "24 pages, 24 API routes and 47 React components for retail and wholesale, kept in sync with the ERP console.",
    },
    {
        title: "Bulk listing",
        body: "Three ways to load a catalogue: a factory Item Master sync, a bulk wizard that autosaves, and live CSV import with three-tier packaging and wholesale minimums.",
    },
    {
        title: "Storefront Studio",
        body: "A CMS with live preview on desktop, tablet and mobile. Heroes, coupons, FAQs and shipping rules change without code.",
    },
    {
        title: "Checkout",
        body: "Razorpay and cash on delivery with GST checked on the server, filters for 100+ vehicle fitments, Google sign-in and role-based access.",
    },
]

export function ExperienceSection() {
    return (
        <Section id="experience" title="Experience">
            <div className="px-5 pt-5 pb-8 md:px-7 md:pt-8">
                <div className="flex items-center gap-4">
                    <Logo src="/logos/plotarmour.jpg" name="PlotArmour" className="bg-black" />
                    <div className="min-w-0 grow sm:flex sm:items-baseline sm:justify-between sm:gap-6">
                        <div>
                            <h3 className="text-lg leading-snug font-semibold">
                                <a href="https://www.plotarmour.in/" target="_blank" rel="noopener noreferrer" className="link">
                                    PlotArmour
                                </a>
                            </h3>
                            <p className="text-muted-foreground">Full-stack software engineer</p>
                        </div>
                        <p className="shrink-0 text-muted-foreground tabular-nums">Feb 2026 – Present</p>
                    </div>
                </div>
                <p className="mt-5 max-w-[38rem] text-[1.0625rem] leading-[1.6]">
                    I designed and built CarXen, an e-commerce platform that sells to both retail customers and wholesale
                    buyers, along with the 32-module ERP console that runs it.
                </p>
            </div>

            <div className="relative grid sm:grid-cols-2">
                {work.map(({ title, body }, i) => (
                    <div
                        key={title}
                        className={`relative border-line px-5 py-5 md:px-7 md:py-6 ${i % 2 ? "sm:border-l" : ""}`}
                    >
                        <span data-rule className="rule" />
                        <h4 className="font-semibold">{title}</h4>
                        <p className="mt-1 leading-[1.55] text-muted-foreground">{body}</p>
                    </div>
                ))}
            </div>

            <p className="relative px-5 py-5 text-muted-foreground md:px-7">
                <span data-rule className="rule" />
                Built with Next.js, React, TypeScript, PostgreSQL, Prisma, Supabase, Tailwind CSS and Razorpay.
            </p>
        </Section>
    )
}
