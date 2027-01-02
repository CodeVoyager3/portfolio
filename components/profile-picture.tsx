"use client"

/* eslint-disable @next/next/no-img-element -- the GitHub avatar is always current, and the photo is already small */
import { useState } from "react"
import { Switch } from "@/components/switch"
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
            <Switch checked={real} onChange={setReal} label="Show my real photo" />
        </div>
    )
}
