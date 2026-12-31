"use client"

import { useRef } from "react"
import Image from "next/image"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"
import { onReveal } from "@/lib/intro"

const CELL = 7
/** Radius at which neighbouring dots close every gap. */
const FULL = CELL * 0.72
const LENS = 130
/** The moon, or the tall cloud by day: the reveal spreads from here. */
const ORIGIN = { x: 0.665, y: 0.15 }

const clamp = gsap.utils.clamp(0, 1)
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * The painting dissolves into the page through dots in the page's own colour.
 * The dots shrink around the pointer, so the picture comes back under it.
 */
export function SceneBanner() {
    const root = useRef<HTMLDivElement>(null)
    const canvas = useRef<HTMLCanvasElement>(null)

    useGSAP(
        () => {
            const el = root.current
            const cv = canvas.current
            const ctx = cv?.getContext("2d")
            if (!el || !cv || !ctx) return

            const calm = !motionOk()
            const state = { reveal: calm ? 1 : 0, x: 0, y: 0, lens: 0 }
            let width = 0
            let height = 0
            let ground = ""

            const draw = () => {
                ctx.clearRect(0, 0, width, height)
                ctx.fillStyle = ground
                ctx.beginPath()
                const reach = Math.hypot(width, height)
                for (let y = CELL / 2; y < height + CELL; y += CELL) {
                    const rest = smooth(clamp((y / height - 0.5) / 0.48))
                    for (let x = CELL / 2; x < width + CELL; x += CELL) {
                        let cover = rest
                        if (state.reveal < 1) {
                            const d = Math.hypot(x - width * ORIGIN.x, y - height * ORIGIN.y) / reach
                            cover = Math.max(rest, 1 - clamp(state.reveal * 2.2 - d * 1.6))
                        }
                        if (state.lens > 0) {
                            const near = 1 - Math.hypot(x - state.x, y - state.y) / LENS
                            if (near > 0) cover *= 1 - smooth(near) * state.lens
                        }
                        const r = cover * FULL
                        if (r < 0.25) continue
                        ctx.moveTo(x + r, y)
                        ctx.arc(x, y, r, 0, Math.PI * 2)
                    }
                }
                ctx.fill()
                cv.dataset.ready = ""
            }

            const readGround = () => {
                ground = getComputedStyle(document.documentElement).getPropertyValue("--background")
                draw()
            }

            const resize = new ResizeObserver(([entry]) => {
                width = entry.contentRect.width
                height = entry.contentRect.height
                const dpr = Math.min(window.devicePixelRatio || 1, 2)
                cv.width = width * dpr
                cv.height = height * dpr
                ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
                readGround()
            })
            resize.observe(el)

            const theme = new MutationObserver(readGround)
            theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })

            const stop = () => {
                resize.disconnect()
                theme.disconnect()
            }
            if (calm) return stop

            const off = onReveal(() => {
                gsap.to(state, { reveal: 1, duration: 1.8, ease: "power2.inOut", onUpdate: draw })
            })

            gsap.fromTo(
                "[data-scene]",
                { yPercent: 0 },
                {
                    yPercent: 5,
                    ease: "none",
                    scrollTrigger: { trigger: el, start: "top top+=56", end: "bottom top", scrub: true },
                }
            )

            const follow = (e: PointerEvent) => {
                if (e.pointerType === "touch") return
                const box = el.getBoundingClientRect()
                const x = e.clientX - box.left
                const y = e.clientY - box.top
                if (state.lens === 0) Object.assign(state, { x, y })
                gsap.to(state, { x, y, lens: 1, duration: 0.45, ease: "power3.out", overwrite: "auto", onUpdate: draw })
            }
            const leave = () => {
                gsap.to(state, { lens: 0, duration: 0.7, ease: "power2.out", overwrite: "auto", onUpdate: draw })
            }
            el.addEventListener("pointermove", follow)
            el.addEventListener("pointerleave", leave)
            return () => {
                stop()
                off()
                el.removeEventListener("pointermove", follow)
                el.removeEventListener("pointerleave", leave)
            }
        },
        { scope: root }
    )

    return (
        <div ref={root} className="relative h-48 overflow-hidden sm:h-72">
            {/* Taller than its frame so the parallax has room to move. */}
            <div data-scene className="absolute inset-x-0 -top-[6%] h-[108%]">
                <Image
                    src="/scene/day.webp"
                    alt="Painted farmland under a bright summer sky, a sunflower beside the path"
                    fill
                    loading="eager"
                    sizes="(min-width: 1080px) 1040px, 100vw"
                    className="object-cover object-[60%_0%] dark:hidden"
                />
                <Image
                    src="/scene/night.webp"
                    alt="The same farmland at night under a full moon"
                    fill
                    loading="eager"
                    sizes="(min-width: 1080px) 1040px, 100vw"
                    className="hidden object-cover object-[60%_0%] dark:block"
                />
            </div>
            <canvas ref={canvas} aria-hidden="true" className="scene-cover absolute inset-0 size-full" />
        </div>
    )
}
