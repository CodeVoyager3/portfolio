import { existsSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { books, coverOf, pickBooks } from "./books"

describe("books", () => {
    it("has one cover file for every book, and no repeated ids", () => {
        expect(books.filter((book) => !existsSync(`public${coverOf(book.id)}`))).toEqual([])
        expect(new Set(books.map((book) => book.id)).size).toBe(books.length)
    })
    it("keeps the order books were read in and skips unknown ids", () => {
        expect(pickBooks(["vibe", "gone", "aie"]).map((book) => book.id)).toEqual(["vibe", "aie"])
        expect(pickBooks([])).toEqual([])
    })
})
