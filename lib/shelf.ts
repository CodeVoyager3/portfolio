import dbConnect from "@/lib/db"
import ReadBookModel from "@/models/ReadBook"

/** Ids of the books marked as read, oldest first. */
export async function getReadIds(): Promise<string[]> {
    await dbConnect()
    const docs = await ReadBookModel.find({}).sort({ addedAt: 1, _id: 1 }).lean<{ _id: string }[]>()
    return docs.map((doc) => doc._id)
}

export async function setRead(id: string, read: boolean) {
    await dbConnect()
    // $setOnInsert: marking a book twice keeps its place on the shelf.
    if (read) await ReadBookModel.updateOne({ _id: id }, { $setOnInsert: { addedAt: new Date() } }, { upsert: true })
    else await ReadBookModel.deleteOne({ _id: id })
}
