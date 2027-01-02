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
                    Nothing on the shelf yet.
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
            {/* The height is reserved, so nothing below moves when a book is pulled out. */}
            <div className="min-h-30 px-4 pb-4 text-[0.8125rem] leading-5 text-muted-foreground sm:min-h-16 sm:px-6">
                {open ? (
                    <>
                        <p>
                            <span className="font-medium text-foreground">{open.title}</span>, {open.author}
                        </p>
                        <p className="mt-1">{open.about}</p>
                    </>
                ) : (
                    <p>Pick a book to see its cover and what it&apos;s about.</p>
                )}
            </div>
        </>
    )
}
