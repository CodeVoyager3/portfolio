"use client"

import { useRef, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { motion, MotionConfig } from "framer-motion"
import { X } from "lucide-react"
import { useModal } from "@/lib/hooks/use-modal"
import { cn } from "@/lib/utils"

interface ModalProps {
    title: string
    /** Keep it stable. */
    onClose: () => void
    /** Selector for what gets focus first. */
    focus: string
    /** Sets the width. */
    className: string
    children: ReactNode
}

/** A pop-up in the middle of the window. Render it inside AnimatePresence. */
export function Modal({ title, onClose, focus, className, children }: ModalProps) {
    const panel = useRef<HTMLDivElement>(null)
    useModal(panel, onClose, focus)

    // In <body>, because a section that is animating in would trap a fixed element.
    return createPortal(
        <MotionConfig reducedMotion="user">
            <div className="fixed inset-0 z-[80] flex items-center justify-center sm:p-6">
                <motion.div
                    className="absolute inset-0 bg-background/85 backdrop-blur-sm"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    onClick={onClose}
                />
                <motion.div
                    ref={panel}
                    role="dialog"
                    aria-modal="true"
                    aria-label={title}
                    className={cn("relative w-full overflow-hidden border border-line bg-card max-sm:border-x-0 sm:rounded-lg", className)}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                    <div className="flex h-11 items-center justify-between pr-1.5 pl-4">
                        <h2 className="text-sm font-semibold tracking-tight">{title}</h2>
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close"
                            className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    </div>
                    {children}
                </motion.div>
            </div>
        </MotionConfig>,
        document.body
    )
}
