"use client"

import { useCallback, useRef } from "react"
import { createPortal } from "react-dom"
import { motion, MotionConfig } from "framer-motion"
import { X } from "lucide-react"
import { useModal } from "@/lib/hooks/use-modal"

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
    const panel = useRef<HTMLDivElement>(null)
    const video = useRef<HTMLVideoElement>(null)
    const close = useCallback(() => onClose(video.current?.currentTime ?? 0), [onClose])
    useModal(panel, close, "video")

    // In <body>, because a card that is animating in would trap a fixed element.
    return createPortal(
        <MotionConfig reducedMotion="user">
            <div className="fixed inset-0 z-[80] flex items-center justify-center sm:p-6">
                <motion.div
                    className="absolute inset-0 bg-background/85 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={close}
                />
                <motion.div
                    ref={panel}
                    role="dialog"
                    aria-modal="true"
                    aria-label={`${name} demo`}
                    // As wide as fits: the video is 16 by 10, and the bars above and below it need 8rem.
                    className="relative w-full max-w-[min(80rem,calc((100dvh-8rem)*1.6))] overflow-hidden border border-line bg-card max-sm:border-x-0 sm:rounded-lg"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                    <div className="flex h-11 items-center justify-between pr-1.5 pl-4">
                        <h2 className="text-sm font-semibold tracking-tight">{name}</h2>
                        <button
                            type="button"
                            onClick={close}
                            aria-label="Close"
                            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </div>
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
                </motion.div>
            </div>
        </MotionConfig>,
        document.body
    )
}
