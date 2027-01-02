/** Sends one change to an admin route. Returns what went wrong, or null. */
export async function save(url: string, body: object): Promise<string | null> {
    try {
        const res = await fetch(url, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        })
        if (res.ok) return null
        return (await res.json().catch(() => null))?.error ?? "Couldn't save that. Try again."
    } catch {
        return "Couldn't save that. Check your connection and try again."
    }
}
