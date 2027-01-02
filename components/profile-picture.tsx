"use client"

/* eslint-disable @next/next/no-img-element -- the GitHub avatar is always current, and the photo is already small */
import { useState } from "react"
import { site } from "@/lib/site"
import { cn } from "@/lib/utils"

const picture = "absolute inset-0 size-full object-cover transition-[opacity,transform,filter] duration-500 ease-out motion-reduce:transition-none"

/** The GitHub avatar, with a switch under it that shows the real photo. */
export function ProfilePicture() {
    const [real, setReal] = useState(false)

    return (
        <div className="flex shrink-0 flex-col items-center gap-2">
            <span className="size-[4.75rem] rounded-lg border border-line p-[3px]">
                <span className="relative block size-full overflow-hidden rounded-[5px] bg-secondary">
                    <img
                        src={site.avatar}
                        alt="Amritesh at a desk, seen from behind, with code on two screens"
                        aria-hidden={real}
                        className={cn(picture, real && "scale-110 opacity-0 blur-[3px]")}
                    />
                    <img
                        src={site.portrait}
                        alt="Amritesh speaking into a microphone"
                        aria-hidden={!real}
                        className={cn(picture, !real && "scale-110 opacity-0 blur-[3px]")}
                    />
                </span>
            </span>
            <button
                type="button"
                role="switch"
                aria-checked={real}
                aria-label="Show my real photo"
                onClick={() => setReal(!real)}
                className={cn(
                    // The tap area is larger than the switch itself.
                    "relative h-[1.125rem] w-8 cursor-pointer rounded-full border transition-colors duration-200 after:absolute after:-inset-x-5 after:-inset-y-2",
                    real ? "border-foreground bg-foreground" : "border-input bg-secondary hover:border-foreground/40"
                )}
            >
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute top-1/2 left-0.5 size-3 -translate-y-1/2 rounded-full transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
                        real ? "translate-x-3.5 bg-background" : "bg-muted-foreground"
                    )}
                />
            </button>
        </div>
    )
}
