import { Section } from "@/components/section"
import { Shelf } from "@/components/shelf"
import { pickBooks } from "@/lib/books"
import { getReadIds } from "@/lib/shelf"

const PATIENCE = 8000

/** Books marked as read in /admin/books. */
export async function BooksSection() {
    let ids: string[]
    try {
        // The database driver waits 30 seconds by default, too long for a visitor.
        const tooSlow = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("The shelf took too long")), PATIENCE))
        ids = await Promise.race([getReadIds(), tooSlow])
    } catch (error) {
        // The rest of the page matters more than the shelf. It is back on the next refresh.
        console.error("Failed to load the shelf:", error)
        return null
    }
    const books = pickBooks(ids)

    return (
        <Section id="books" title="Books" action={books.length > 0 && `${books.length} read`}>
            <p className="px-4 pt-5 text-sm leading-6 text-muted-foreground sm:px-6">
                Docs and tutorials show me how to use a tool. Books are where I learn why it works, mostly around AI and the
                systems behind it. One goes on this shelf only after I&apos;ve finished it.
            </p>
            <Shelf books={books} />
        </Section>
    )
}
