"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui-bits"
import { cn } from "@/lib/utils"

export function GitHubSyncButton() {
    const router = useRouter()
    const [syncing, setSyncing] = useState(false)
    const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)

    const sync = async () => {
        setSyncing(true)
        setResult(null)
        try {
            const res = await fetch("/api/admin/github-sync", { method: "POST" })
            const data = await res.json()
            setResult(res.ok ? { ok: true, message: `${data.synced} synced` } : { ok: false, message: data.error || "Sync failed" })
            if (res.ok) router.refresh()
        } catch {
            setResult({ ok: false, message: "Sync failed" })
        } finally {
            setSyncing(false)
        }
    }

    return (
        <div className="flex items-center gap-3">
            <span role="status" className={cn("line-clamp-2 text-right text-xs", result?.ok === false && "text-destructive")}>
                {result?.message}
            </span>
            <Button onClick={sync} disabled={syncing}>
                <RefreshCw className={cn("size-3.5", syncing && "animate-spin")} aria-hidden="true" />
                {syncing ? "Syncing" : "Sync"}
            </Button>
        </div>
    )
}
