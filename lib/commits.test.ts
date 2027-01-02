import { describe, expect, it } from "vitest"
import { groupByDay, isGraphMonth, shade } from "./commits"

const commit = (sha: string, date: string, more: { private?: boolean; message?: string } = {}) => ({
    sha,
    html_url: `https://github.com/x/${sha}`,
    commit: { message: more.message ?? "Fix it", author: { date } },
    repository: { name: "portfolio", private: more.private ?? false },
})

describe("groupByDay", () => {
    it("uses the day on the author's clock, as GitHub does", () => {
        // 1 December in India, still 30 November in UTC
        const days = groupByDay([commit("a", "2026-12-01T01:30:00.000+05:30")], "2026-12")
        expect(Object.keys(days)).toEqual(["2026-12-01"])
    })

    it("leaves out other months, repeats and private repositories", () => {
        const days = groupByDay(
            [
                commit("a", "2026-12-02T10:00:00Z"),
                commit("a", "2026-12-02T10:00:00Z"),
                commit("b", "2026-11-30T10:00:00Z"),
                commit("c", "2026-12-02T10:00:00Z", { private: true }),
            ],
            "2026-12"
        )
        expect(days["2026-12-02"].map((c) => c.sha)).toEqual(["a"])
        expect(Object.keys(days)).toHaveLength(1)
    })

    it("keeps only the first line of a message", () => {
        const days = groupByDay([commit("a", "2026-12-02T10:00:00Z", { message: "Title\n\nBody" })], "2026-12")
        expect(days["2026-12-02"][0].message).toBe("Title")
    })
})

describe("shade", () => {
    const levels = (...counts: number[]) => shade(counts.map((count, i) => ({ date: String(i), count }))).map((d) => d.level)

    it("is not flattened by one huge day", () => {
        expect(levels(0, 1, 2, 3, 4, 5, 6, 7, 500)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4])
    })
    it("gives equal days the same shade, and copes with an empty year", () => {
        expect(new Set(levels(2, 2, 2, 2)).size).toBe(1)
        expect(levels(0, 0)).toEqual([0, 0])
    })
})

describe("isGraphMonth", () => {
    const now = new Date("2027-01-02T12:00:00Z")
    it("accepts the last year", () => {
        for (const month of ["2027-01", "2026-12", "2026-01"]) expect(isGraphMonth(month, now)).toBe(true)
    })
    it("refuses anything else", () => {
        for (const month of [null, "", "2026-13", "2020-05", "2028-01", "2026-12 repo:x/y"]) expect(isGraphMonth(month, now)).toBe(false)
    })
})
