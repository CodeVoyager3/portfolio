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
                action="The original posts, from LinkedIn"
            >
                <div className="grid items-start gap-4 px-4 py-5 sm:grid-cols-2 sm:px-6">
                    {hackathonWins.map((win) => (
                        <LinkedInPostEmbed key={win.id} win={win} initialEmbed={embeds[win.url]} />
                    ))}
                </div>
            </Section>
        </PageLayout>
    )
}
