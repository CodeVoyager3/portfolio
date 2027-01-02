"use client"

import { useCallback, useRef } from "react"
import { Modal } from "@/components/modal"

interface DemoPopupProps {
    src: string
    poster: string
    name: string
    label: string
    /** Where the small video was, so the big one carries on from there. */
    startAt: number
    /** Called with the time the big video had reached. Keep it stable. */
    onClose: (time: number) => void
}

/** A demo as large as the window allows, with the browser's own controls. */
export function DemoPopup({ src, poster, name, label, startAt, onClose }: DemoPopupProps) {
    const video = useRef<HTMLVideoElement>(null)
    const close = useCallback(() => onClose(video.current?.currentTime ?? 0), [onClose])

    return (
        // As wide as fits: the video is 16 by 10, and the bars above and below it need 8rem.
        <Modal title={name} onClose={close} focus="video" className="max-w-[min(80rem,calc((100dvh-8rem)*1.6))]">
            <video
                ref={video}
                src={src}
                poster={poster}
                aria-label={label}
                controls
                autoPlay
                muted
                loop
                playsInline
                onLoadedMetadata={(e) => {
                    e.currentTarget.currentTime = startAt
                }}
                className="block aspect-[16/10] w-full bg-secondary object-cover outline-offset-[-2px]!"
            />
            <p className="px-4 py-3 text-xs leading-5 text-muted-foreground">{label}.</p>
        </Modal>
    )
}
