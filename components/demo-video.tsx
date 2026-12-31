"use client"

import { useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { motionOk } from "@/lib/gsap"

/**
 * A silent looping demo. It loads and plays only while on screen, stays on its
 * poster under reduced motion, and can always be paused.
 */
export function DemoVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
    const video = useRef<HTMLVideoElement>(null)
    const wanted = useRef(true)
    const [playing, setPlaying] = useState(false)

    useEffect(() => {
        const el = video.current
        if (!el) return
        wanted.current = motionOk()
        const seen = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && wanted.current) el.play().catch(() => {})
                else el.pause()
            },
            { threshold: 0.4 }
        )
        seen.observe(el)
        return () => seen.disconnect()
    }, [])

    const toggle = () => {
        const el = video.current
        if (!el) return
        wanted.current = el.paused
        if (el.paused) el.play().catch(() => {})
        else el.pause()
    }

    return (
        <>
            <video
                ref={video}
                src={src}
                poster={poster}
                aria-label={label}
                muted
                loop
                playsInline
                preload="none"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                className="block aspect-[16/10] w-full rounded-[5px] bg-secondary object-cover shadow-[0_8px_24px_-8px_rgb(0_0_0/0.55)]"
            />
            <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause demo" : "Play demo"}
                className="absolute right-2 bottom-2 z-10 flex size-7 items-center justify-center rounded-md bg-black/70 text-white transition-opacity duration-200 hover:bg-black focus-visible:opacity-100 data-[playing=true]:opacity-0 group-hover:data-[playing=true]:opacity-100 pointer-coarse:data-[playing=true]:opacity-70"
                data-playing={playing}
            >
                {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            </button>
        </>
    )
}
