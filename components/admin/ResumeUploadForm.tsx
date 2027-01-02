"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { ArrowUpRight, Upload } from "lucide-react"
import { LinkButton } from "@/components/ui-bits"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

interface ResumeMeta {
    fileName: string
    size: number
    updatedAt: string | null
}

export function ResumeUploadForm({ meta }: { meta: ResumeMeta | null }) {
    const router = useRouter()
    const input = useRef<HTMLInputElement>(null)
    const [uploading, setUploading] = useState(false)
    const [dragOver, setDragOver] = useState(false)
    const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)

    const upload = async (file: File | undefined) => {
        if (!file || uploading) return
        if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
            setResult({ ok: false, message: "That isn't a PDF." })
            return
        }
        setUploading(true)
        setResult(null)
        try {
            const body = new FormData()
            body.append("file", file)
            const res = await fetch("/api/admin/resume", { method: "POST", body })
            const data = await res.json()
            setResult(res.ok ? { ok: true, message: `${file.name} is live now.` } : { ok: false, message: data.error || "Upload failed." })
            if (res.ok) router.refresh()
        } catch {
            setResult({ ok: false, message: "Upload failed. Try again." })
        } finally {
            setUploading(false)
        }
    }

    return (
        <>
            <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-4 sm:px-6">
                {meta ? (
                    <>
                        <div className="min-w-0">
                            <p className="truncate text-sm leading-5 font-medium">{meta.fileName}</p>
                            <p className="font-mono text-xs leading-5 text-muted-foreground">
                                {Math.round(meta.size / 1024)} KB
                                {meta.updatedAt &&
                                    `, updated ${new Date(meta.updatedAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" })}`}
                            </p>
                        </div>
                        <LinkButton href={site.resume} target="_blank" rel="noopener noreferrer">
                            Open
                            <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </LinkButton>
                    </>
                ) : (
                    <p className="text-[0.8125rem] text-muted-foreground">No résumé yet, so the button on your site leads nowhere.</p>
                )}
            </div>
            <div className="px-4 py-5 sm:px-6">
                <button
                    type="button"
                    onClick={() => input.current?.click()}
                    onDragOver={(e) => {
                        e.preventDefault()
                        setDragOver(true)
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                        e.preventDefault()
                        setDragOver(false)
                        upload(e.dataTransfer.files?.[0])
                    }}
                    disabled={uploading}
                    className={cn(
                        "flex w-full flex-col items-center gap-1 rounded-md border border-dashed px-6 py-10 text-[0.8125rem] transition-colors",
                        dragOver ? "border-foreground bg-secondary" : "border-input hover:border-foreground/40"
                    )}
                >
                    <Upload className="mb-2 size-4 text-muted-foreground" aria-hidden="true" />
                    <span className="font-medium">{uploading ? "Uploading" : meta ? "Replace it with a new PDF" : "Upload a PDF"}</span>
                    <span className="text-muted-foreground">Click or drop the file here, up to 10 MB</span>
                </button>
                <input
                    ref={input}
                    type="file"
                    accept="application/pdf,.pdf"
                    aria-label="Résumé PDF"
                    className="hidden"
                    onChange={(e) => {
                        upload(e.target.files?.[0])
                        e.target.value = ""
                    }}
                />
                <p role="status" className={cn("mt-3 text-[0.8125rem] text-muted-foreground empty:hidden", result?.ok === false && "text-destructive")}>
                    {result?.message}
                </p>
            </div>
        </>
    )
}
