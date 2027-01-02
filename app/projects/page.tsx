import type { Metadata } from "next"
import PageLayout from "@/components/PageLayout"
import { ProjectsIndex } from "@/components/projects-index"

export const metadata: Metadata = {
    title: "Projects | Amritesh Kumar Rai",
    description: "EigenPlot, CORTEX and projects built in a team by Amritesh Kumar Rai.",
}

export default function ProjectsPage() {
    return (
        <PageLayout>
            <ProjectsIndex />
        </PageLayout>
    )
}
