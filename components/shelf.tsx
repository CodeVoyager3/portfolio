"use client"

import { useState } from "react"
import { Bookshelf } from "@/components/motion/bookshelf"
import { coverOf, type Book } from "@/lib/books"

/** The 3D shelf, with the open book named under it. */
export function Shelf({ books }: { books: Book[] }) {
    const [openId, setOpenId] = useState<string | null>(null)
    const open = books.find((book) => book.id === openId)

    if (books.length === 0) {
        return (
            <>
                <div className="h-20" />
                <div className="band h-2!" aria-hidden="true" />
                <p className="px-4 py-4 text-[0.8125rem] text-muted-foreground sm:px-6">
                    Nothing here yet. Books go on the shelf once I&apos;ve finished them.
                </p>
            </>
        )
    }

    return (
        <>
            <Bookshelf
                books={books.map((book) => ({ ...book, coverImage: coverOf(book.id) }))}
                value={openId}
                onValueChange={setOpenId}
                height={288}
                coverRatio={0.76}
                openGap={13}
            />
            <p className="truncate px-4 pb-4 text-[0.8125rem] text-muted-foreground sm:px-6">
                {open ? (
                    <>
                        <span className="font-medium text-foreground">{open.title}</span>, {open.author}
                    </>
                ) : (
                    "Pick a book to see its cover."
                )}
            </p>
        </>
    )
}
