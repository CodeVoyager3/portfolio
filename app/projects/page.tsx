import type { Metadata } from "next"
import PageLayout from "@/components/PageLayout"
import { ProjectsIndex } from "@/components/projects-index"
import { DataService } from "@/lib/data-service"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
    title: "Projects | Amritesh Kumar Rai",
    description: "Everything Amritesh Kumar Rai has published on GitHub, with live links where they exist.",
}

export default async function ProjectsPage() {
    const projects = await DataService.getPublishedProjects()

    return (
        <PageLayout>
            <ProjectsIndex projects={projects} />
        </PageLayout>
    )
}
