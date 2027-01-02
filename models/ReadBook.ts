import mongoose from 'mongoose';

/** One document per book on the shelf. _id is the book's id in lib/books.ts. */
const ReadBookSchema = new mongoose.Schema({
    _id: { type: String, required: true },
    addedAt: { type: Date, required: true },
});

export default mongoose.models.ReadBook || mongoose.model('ReadBook', ReadBookSchema);
