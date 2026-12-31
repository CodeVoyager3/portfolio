import { Entry } from "@/components/entry"
import { Section } from "@/components/section"

const work = [
    ["Storefront", "24 pages, 24 API routes and 47 React components for retail and wholesale, in sync with the ERP console."],
    ["Bulk listing", "Item Master sync, a bulk wizard that autosaves, and live CSV import with three-tier packaging and MOQ pricing."],
    ["Studio CMS", "Live preview on desktop, tablet and mobile. Heroes, coupons, FAQs and shipping rules change without code."],
    ["Checkout", "Razorpay and COD with GST checked on the server, filters for 100+ vehicle fitments, and role-based access."],
]

export function ExperienceSection() {
    return (
        <Section id="experience" title="Experience">
            <Entry
                logo="/logos/plotarmour.jpg"
                name="PlotArmour"
                href="https://www.plotarmour.in/"
                detail="Full-stack software engineer, CarXen e-commerce and ERP"
                when="Feb 2026 – Present"
                dark
            />
            <dl className="grid border-t border-line sm:grid-cols-2">
                {work.map(([title, body], i) => (
                    <div
                        key={title}
                        className={`border-line px-4 py-4 sm:px-6 ${i ? "max-sm:border-t" : ""} ${i > 1 ? "sm:border-t" : ""} ${i % 2 ? "sm:border-l" : ""}`}
                    >
                        <dt className="text-[0.8125rem] font-medium">{title}</dt>
                        <dd className="mt-1 text-[0.8125rem] leading-[1.55] text-muted-foreground">{body}</dd>
                    </div>
                ))}
            </dl>
        </Section>
    )
}
