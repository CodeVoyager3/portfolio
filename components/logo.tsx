"use client"

import { useCallback, useState } from "react"

/** A square logo that falls back to its initial if the file cannot load. */
export function Logo({ src, name, className = "" }: { src: string; name: string; className?: string }) {
    const [failed, setFailed] = useState(false)
    // The request can fail before React attaches onError, so check once on mount too.
    const check = useCallback((img: HTMLImageElement | null) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true)
    }, [])

    return (
        <span
            className={`flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-line bg-white text-sm font-semibold text-[#10151f] ${className}`}
        >
            {failed ? (
                name[0]
            ) : (
                // eslint-disable-next-line @next/next/no-img-element -- needs onError; tiny file
                <img ref={check} src={src} alt="" className="size-full object-contain" onError={() => setFailed(true)} />
            )}
        </span>
    )
}
