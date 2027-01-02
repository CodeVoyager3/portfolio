"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Star } from "lucide-react"
import { save } from "@/components/admin/save"
import { Switch } from "@/components/switch"

export interface Repo {
    repoId: number
    name: string
    description: string
    url: string
    language: string
    stars: number
    pinned: boolean
    published: boolean
}

export function RepoList({ repos }: { repos: Repo[] }) {
    const router = useRouter()
    const [saving, setSaving] = useState<number | null>(null)
    const [error, setError] = useState<string | null>(null)

    const publish = async (repoId: number, published: boolean) => {
        setSaving(repoId)
        setError(await save("/api/admin/github-publish", { repoId, published }))
        setSaving(null)
        router.refresh()
    }

    return (
        <>
            {error && (
                <p role="alert" className="px-4 pt-4 text-[0.8125rem] text-destructive sm:px-6">
                    {error}
                </p>
            )}
            <ul className="divide-y divide-line">
                {repos.map((repo) => (
                    <li key={repo.repoId} className="flex items-center gap-4 px-4 py-3.5 sm:px-6">
                        <div className="min-w-0 grow">
                            <p className="truncate text-sm leading-5 font-medium">
                                <a href={repo.url} target="_blank" rel="noopener noreferrer" className="link">
                                    {repo.name}
                                </a>
                            </p>
                            <p className="truncate text-[0.8125rem] leading-5 text-muted-foreground">{repo.description || "No description"}</p>
                        </div>
                        <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-muted-foreground max-sm:hidden">
                            {repo.stars > 0 && (
                                <span className="flex items-center gap-1">
                                    <Star className="size-3" aria-hidden="true" />
                                    {repo.stars}
                                    <span className="sr-only">stars</span>
                                </span>
                            )}
                            {repo.language}
                        </div>
                        {repo.pinned ? (
                            <span className="shrink-0 text-xs text-muted-foreground">Pinned</span>
                        ) : (
                            <Switch
                                checked={repo.published}
                                disabled={saving === repo.repoId}
                                onChange={(published) => publish(repo.repoId, published)}
                                label={`Publish ${repo.name}`}
                            />
                        )}
                    </li>
                ))}
            </ul>
        </>
    )
}
