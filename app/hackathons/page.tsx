import type { Metadata } from "next"
import { LinkedInPostEmbed } from "@/components/linkedin-post-embed"
import PageLayout from "@/components/PageLayout"
import { Section } from "@/components/section"
import { hackathonWins } from "@/lib/hackathons"
import { fetchLinkedInEmbedsForUrls } from "@/lib/linkedin-embed"

export const revalidate = 3600

export const metadata: Metadata = {
    title: "Hackathons | Amritesh Kumar Rai",
    description: "Hackathon results from Amritesh Kumar Rai, with the original LinkedIn posts and photos.",
}

export default async function HackathonsPage() {
    const embeds = await fetchLinkedInEmbedsForUrls(hackathonWins.map((win) => win.url))

    return (
        <PageLayout>
            <Section
                as="h1"
                id="all-hackathons"
                title="Hackathons"
                action={<p className="text-muted-foreground">The original posts, from LinkedIn</p>}
            >
                <div className="grid items-start gap-5 px-5 pt-5 pb-10 md:grid-cols-2 md:px-7 md:pt-8">
                    {hackathonWins.map((win) => (
                        <LinkedInPostEmbed key={win.id} win={win} initialEmbed={embeds[win.url]} />
                    ))}
                </div>
            </Section>
        </PageLayout>
    )
}
