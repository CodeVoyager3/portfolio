import { GitHubSyncButton } from "@/components/admin/GitHubSyncButton"
import { RepoList, type Repo } from "@/components/admin/RepoList"
import { Section } from "@/components/section"
import dbConnect from "@/lib/db"
import GitHubProjectModel from "@/models/GitHubProject"
import type { GitHubProjectDocument } from "@/types"

export const dynamic = "force-dynamic"

async function getRepos(): Promise<Repo[]> {
    await dbConnect()
    const docs = await GitHubProjectModel.find({}).sort({ pinned: -1, published: -1, stars: -1, name: 1 }).lean<GitHubProjectDocument[]>()
    return docs.map((doc) => ({
        repoId: doc.repoId,
        name: doc.name,
        description: doc.description || "",
        url: doc.url,
        language: doc.language || "",
        stars: doc.stars || 0,
        pinned: doc.pinned || false,
        published: doc.published || false,
    }))
}

export default async function AdminProjectsPage() {
    const repos = await getRepos()

    return (
        <Section id="projects" title="Projects" as="h1" action={<GitHubSyncButton />}>
            <div className="space-y-2 border-b border-line px-4 py-4 text-[0.8125rem] leading-5 text-muted-foreground sm:px-6">
                <p>
                    The projects on your site are picked by hand in the code, so these switches don&apos;t change what visitors see.
                    They only decide which repos <code className="font-mono text-xs">/api/projects</code> returns.
                </p>
                {!process.env.GITHUB_TOKEN && (
                    <p>
                        <code className="font-mono text-xs text-foreground">GITHUB_TOKEN</code> isn&apos;t set, so syncing can&apos;t
                        see which repos are pinned on your profile.
                    </p>
                )}
            </div>
            {repos.length > 0 ? (
                <RepoList repos={repos} />
            ) : (
                <p className="px-4 py-6 text-[0.8125rem] text-muted-foreground sm:px-6">No repos yet. Sync to load them from GitHub.</p>
            )}
        </Section>
    )
}
