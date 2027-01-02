import { BookPicker } from "@/components/admin/BookPicker"
import { getReadIds } from "@/lib/shelf"

export const dynamic = "force-dynamic"

export default async function AdminBooksPage() {
    return <BookPicker initialIds={await getReadIds()} />
}
