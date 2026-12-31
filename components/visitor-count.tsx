"use client"

import { useEffect, useState } from "react"

// Set by the counter this replaced. Those browsers are already in the total.
const OLD_FLAG = "counted-visit"

/** Counting rules live in app/api/visitors/route.ts. */
export function VisitorCount() {
    const [count, setCount] = useState<number | null>(null)

    useEffect(() => {
        let live = true
        let alreadyCounted = false
        try {
            alreadyCounted = localStorage.getItem(OLD_FLAG) === "1"
        } catch {}
        fetch("/api/visitors", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ alreadyCounted }),
        })
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (live && typeof data?.count === "number") setCount(data.count)
            })
            .catch(() => {})
        return () => {
            live = false
        }
    }, [])

    if (count === null) return null

    return (
        <p className="tabular-nums">
            {count.toLocaleString("en-US")} {count === 1 ? "visitor" : "visitors"}
        </p>
    )
}
