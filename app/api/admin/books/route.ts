import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { isAdminUser } from "@/lib/admin-auth"
import { books } from "@/lib/books"
import { setRead } from "@/lib/shelf"

export async function PATCH(req: Request) {
    if (!(await isAdminUser())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const body = await req.json().catch(() => null)
    const known = books.some((book) => book.id === body?.id)
    if (!known || typeof body.read !== "boolean") {
        return NextResponse.json({ error: "A book id from the list and read are required" }, { status: 400 })
    }

    try {
        await setRead(body.id, body.read)
        revalidatePath("/")
        return NextResponse.json({ id: body.id, read: body.read })
    } catch (error) {
        console.error("Failed to update the shelf:", error)
        return NextResponse.json({ error: "Couldn't save that" }, { status: 500 })
    }
}
