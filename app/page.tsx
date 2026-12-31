import { Suspense } from "react"
import { EducationSection } from "@/components/education"
import { ExperienceSection } from "@/components/experience"
import { FootballSection } from "@/components/football"
import { GitHubActivitySection } from "@/components/github-activity"
import { HackathonsSection } from "@/components/hackathons"
import { HeroSection } from "@/components/hero"
import { Intro } from "@/components/intro"
import PageLayout from "@/components/PageLayout"
import { ProjectsPending, ProjectsSection } from "@/components/projects"
import { Sheet } from "@/components/section"
import { StackSection } from "@/components/stack"

export const dynamic = "force-dynamic"

export default function Home() {
    return (
        <>
            <Intro />
            <PageLayout>
                <HeroSection />
                <Sheet>
                    <ExperienceSection />
                    {/* Streamed, so a cold database never holds up the intro. */}
                    <Suspense fallback={<ProjectsPending />}>
                        <ProjectsSection />
                    </Suspense>
                    <StackSection />
                    <HackathonsSection />
                    <GitHubActivitySection />
                    <EducationSection />
                    <FootballSection />
                </Sheet>
            </PageLayout>
        </>
    )
}
