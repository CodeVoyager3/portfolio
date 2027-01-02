"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { AnimatePresence } from "framer-motion"
import { Maximize2, Pause, Play } from "lucide-react"
import { DemoPopup } from "@/components/demo-popup"
import { motionOk } from "@/lib/gsap"

/**
 * A silent looping demo. It loads and plays only while on screen, stays on its
 * poster under reduced motion, and can always be paused. Clicking it opens it large.
 */
export function DemoVideo({ src, poster, name, label }: { src: string; poster: string; name: string; label: string }) {
    const video = useRef<HTMLVideoElement>(null)
    const wanted = useRef(true)
    const [playing, setPlaying] = useState(false)
    /** The time the pop-up starts from, or null while it is closed. */
    const [popup, setPopup] = useState<number | null>(null)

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

    const enlarge = () => {
        video.current?.pause()
        setPopup(video.current?.currentTime ?? 0)
    }

    const shrink = useCallback((time: number) => {
        setPopup(null)
        const el = video.current
        if (!el) return
        el.currentTime = time
        if (wanted.current) el.play().catch(() => {})
    }, [])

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
            <button type="button" onClick={enlarge} aria-label={`Watch the ${name} demo larger`} className="group/demo absolute inset-0 cursor-pointer rounded-lg">
                <span className="absolute right-2 bottom-2 flex size-7 items-center justify-center rounded-md bg-black/70 text-white transition-colors duration-200 group-hover/demo:bg-black">
                    <Maximize2 className="size-3.5" aria-hidden="true" />
                </span>
            </button>
            <button
                type="button"
                onClick={toggle}
                aria-label={playing ? "Pause demo" : "Play demo"}
                className="absolute right-10 bottom-2 z-10 flex size-7 items-center justify-center rounded-md bg-black/70 text-white transition-opacity duration-200 hover:bg-black focus-visible:opacity-100 data-[playing=true]:opacity-0 group-hover:data-[playing=true]:opacity-100 pointer-coarse:data-[playing=true]:opacity-70"
                data-playing={playing}
            >
                {playing ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
            </button>
            <AnimatePresence>
                {popup !== null && <DemoPopup src={src} poster={poster} name={name} label={label} startAt={popup} onClose={shrink} />}
            </AnimatePresence>
        </>
    )
}
