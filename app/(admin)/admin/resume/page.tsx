import { ResumeUploadForm } from "@/components/admin/ResumeUploadForm"
import { Section } from "@/components/section"
import { getResumeMeta } from "@/lib/resume"

export const dynamic = "force-dynamic"

export default async function AdminResumePage() {
    return (
        <Section id="resume" title="Résumé" as="h1">
            <ResumeUploadForm meta={await getResumeMeta()} />
        </Section>
    )
}
