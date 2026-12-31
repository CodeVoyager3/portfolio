"use client"

import { forwardRef } from "react"
import { cn } from "@/lib/utils"

/** Splits a word into animatable letters while screen readers get the word. */
export const Letters = forwardRef<HTMLSpanElement, { text: string; className?: string }>(
    function Letters({ text, className }, ref) {
        return (
            <span className={cn("inline-block whitespace-nowrap", className)}>
                <span className="sr-only">{text}</span>
                <span ref={ref} aria-hidden="true">
                    {[...text].map((letter, i) => (
                        <span key={i} data-letter className="inline-block">
                            {letter}
                        </span>
                    ))}
                </span>
            </span>
        )
    }
)

export const lettersOf = (el: Element | null) =>
    el ? Array.from(el.querySelectorAll("[data-letter]")) : []
