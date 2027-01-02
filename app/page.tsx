import { AboutSection } from "@/components/about"
import { BooksSection } from "@/components/books"
import { ConnectSection } from "@/components/connect"
import { EducationSection } from "@/components/education"
import { ExperienceSection } from "@/components/experience"
import { GitHubActivitySection } from "@/components/github-activity"
import { HackathonsSection } from "@/components/hackathons"
import { HeroSection } from "@/components/hero"
import { Intro } from "@/components/intro"
import PageLayout from "@/components/PageLayout"
import { ProjectsSection } from "@/components/projects"
import { SkillsSection } from "@/components/skills"

// The shelf is refreshed at once when a book is added. This covers a failed refresh.
export const revalidate = 300

export default function Home() {
    return (
        <>
            <Intro />
            <PageLayout>
                <HeroSection />
                <AboutSection />
                <ConnectSection />
                <ExperienceSection />
                <ProjectsSection />
                <SkillsSection />
                <HackathonsSection />
                <GitHubActivitySection />
                <EducationSection />
                <BooksSection />
            </PageLayout>
        </>
    )
}
