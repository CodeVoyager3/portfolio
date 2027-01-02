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
            <Shelf books={books} />
        </Section>
    )
}
