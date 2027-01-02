import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { Section } from "@/components/section"
import { books, pickBooks } from "@/lib/books"
import { DataService } from "@/lib/data-service"
import { getResumeMeta } from "@/lib/resume"
import { getReadIds } from "@/lib/shelf"
import { readVisitors } from "@/lib/visitors"

export const dynamic = "force-dynamic"

const row = "flex h-14 items-center gap-4 px-4 text-sm sm:px-6"

export default async function AdminOverview() {
    // One slow or broken source shouldn't take the whole page down.
    const [read, resume, visitors, repos] = await Promise.all([
        getReadIds().then((ids) => `${pickBooks(ids).length} of ${books.length} on the shelf`).catch(() => null),
        getResumeMeta().then((meta) => meta?.fileName ?? "None uploaded").catch(() => null),
        readVisitors().then((count) => count.toLocaleString("en-US")).catch(() => null),
        DataService.getStats(),
    ])
    const rows = [
        { label: "Books", value: read, href: "/admin/books" },
        { label: "Projects", value: `${repos.total} synced, ${repos.published} published`, href: "/admin/github" },
        { label: "Résumé", value: resume, href: "/admin/resume" },
    ]

    return (
        <Section id="overview" title="Overview" as="h1">
            <ul className="divide-y divide-line border-b border-line">
                {rows.map(({ label, value, href }) => (
                    <li key={label}>
                        <Link href={href} className={`${row} transition-colors hover:bg-secondary`}>
                            <span className="font-medium">{label}</span>
                            <span className="ml-auto truncate text-[0.8125rem] text-muted-foreground">{value ?? "Couldn't load"}</span>
                            <ChevronRight className="-ml-2 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        </Link>
                    </li>
                ))}
                <li className={row}>
                    <span className="font-medium">Visitors</span>
                    <span className="mr-6 ml-auto text-[0.8125rem] text-muted-foreground tabular-nums">{visitors ?? "Couldn't load"}</span>
                </li>
            </ul>
        </Section>
    )
}
