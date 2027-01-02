"use client"

/* eslint-disable @next/next/no-img-element -- small covers, already compressed */
import { useState } from "react"
import { save } from "@/components/admin/save"
import { Section } from "@/components/section"
import { Shelf } from "@/components/shelf"
import { Switch } from "@/components/switch"
import { books, coverOf, pickBooks } from "@/lib/books"

export function BookPicker({ initialIds }: { initialIds: string[] }) {
    const [ids, setIds] = useState(initialIds)
    const [saving, setSaving] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const mark = async (id: string, read: boolean) => {
        const before = ids
        setIds(read ? [...ids, id] : ids.filter((other) => other !== id))
        setSaving(id)
        setError(null)
        const problem = await save("/api/admin/books", { id, read })
        if (problem) {
            setIds(before)
            setError(problem)
        }
        setSaving(null)
    }

    return (
        <>
            <Section id="shelf" title="Books" as="h1" action={`${ids.length} on the shelf`}>
                <Shelf books={pickBooks(ids)} />
            </Section>
            <Section id="list" title="Reading list" action="From Winter Arc">
                <p className="px-4 pt-4 pb-1 text-[0.8125rem] text-muted-foreground sm:px-6">
                    Switch a book on once you&apos;ve read it. It goes on your home page shelf straight away.
                </p>
                {error && (
                    <p role="alert" className="px-4 pt-2 text-[0.8125rem] text-destructive sm:px-6">
                        {error}
                    </p>
                )}
                <ul className="divide-y divide-line">
                    {books.map((book) => (
                        <li key={book.id} className="flex items-center gap-4 px-4 py-3 sm:px-6">
                            <img src={coverOf(book.id)} alt="" className="h-14 w-[2.625rem] shrink-0 rounded-[3px] border border-line object-cover" />
                            <div className="min-w-0 grow">
                                <p className="text-sm leading-5 font-medium">{book.title}</p>
                                <p className="text-[0.8125rem] leading-5 text-muted-foreground">{book.author}</p>
                            </div>
                            <Switch
                                checked={ids.includes(book.id)}
                                // One at a time, so a failed save can go back to the right list.
                                disabled={saving !== null}
                                onChange={(read) => mark(book.id, read)}
                                label={`I've read ${book.title}`}
                            />
                        </li>
                    ))}
                </ul>
            </Section>
        </>
    )
}
