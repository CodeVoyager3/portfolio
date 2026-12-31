"use client"

import { useRef } from "react"
import { DotMark, MARK_COLS } from "@/components/dot-mark"
import { gsap, useGSAP } from "@/lib/gsap"
import { announceReveal, INTRO_KEY } from "@/lib/intro"

/**
 * First visit only. The page's own rules are drawn and the name lights up on a
 * dot matrix: built column by column, broken, then fixed. It then becomes the
 * wordmark in the header. Any key or click skips it.
 */
export function Intro() {
    const root = useRef<HTMLDivElement>(null)

    useGSAP(
        () => {
            const html = document.documentElement
            if (html.dataset.intro !== "play" || !root.current) return

            const q = gsap.utils.selector(root)
            const dots = q("[data-dot]") as unknown as SVGRectElement[]
            const mark = q("[data-mark]")[0]
            const acts = q("[data-act]")
            const showAct = (index: number) =>
                acts.forEach((el, i) => gsap.set(el, { autoAlpha: i === index ? 1 : 0 }))
            const loose = dots.filter(() => Math.random() < 0.34)

            const finish = () => {
                html.dataset.intro = "done"
                try {
                    sessionStorage.setItem(INTRO_KEY, "1")
                } catch {}
            }

            let to = { x: 0, y: 0, scale: 1 }
            const aim = () => {
                const target = document.querySelector("[data-wordmark]")?.getBoundingClientRect()
                const from = mark.getBoundingClientRect()
                if (target) to = { x: target.left - from.left, y: target.top - from.top, scale: target.width / from.width }
            }

            gsap.set(dots, { opacity: 0 })
            gsap.set(mark, { autoAlpha: 1 })
            const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: finish })
            tl.fromTo(q("[data-line=v]"), { scaleY: 0 }, { scaleY: 1, duration: 0.7 }, 0)
                .fromTo(q("[data-line=h]"), { scaleX: 0 }, { scaleX: 1, duration: 0.7 }, 0.1)
                .from(q("[data-panel]"), { opacity: 0, duration: 0.4, ease: "none" }, 0.1)
                .call(showAct, [0], 0.3)
                .to(
                    dots,
                    { opacity: 1, duration: 0.01, delay: (_, el: SVGRectElement) => (Number(el.dataset.dot) / MARK_COLS) * 0.7 },
                    0.3
                )
                .call(showAct, [1], 1.15)
                .to(
                    loose,
                    {
                        x: () => gsap.utils.random(-3, 3, 1),
                        y: () => gsap.utils.random(-3, 3, 1),
                        opacity: () => gsap.utils.random(0.25, 1),
                        duration: 0.14,
                        ease: "steps(3)",
                    },
                    1.15
                )
                .call(showAct, [2], 1.5)
                .to(loose, { x: 0, y: 0, opacity: 1, duration: 0.24, ease: "steps(5)", stagger: { amount: 0.18, from: "random" } }, 1.5)
                .to(q("[data-panel]"), { opacity: 0, duration: 0.2, ease: "none" }, 2)
                .call(showAct, [-1], 2)
                .call(
                    () => {
                        aim()
                        announceReveal()
                    },
                    undefined,
                    2.1
                )
                .to(
                    mark,
                    { x: () => to.x, y: () => to.y, scale: () => to.scale, duration: 0.7, ease: "power4.inOut" },
                    2.11
                )
                .to(q("[data-ground]"), { autoAlpha: 0, duration: 0.45, ease: "power1.out" }, 2.3)

            const skip = () => {
                if (tl.time() < 2.05) tl.seek(2.05, false)
            }
            window.addEventListener("pointerdown", skip)
            window.addEventListener("keydown", skip)
            return () => {
                window.removeEventListener("pointerdown", skip)
                window.removeEventListener("keydown", skip)
            }
        },
        { scope: root }
    )

    return (
        <div ref={root} className="intro fixed inset-0 z-[90]" aria-hidden="true">
            <div data-ground className="absolute inset-0 bg-background">
                <div className="relative mx-auto h-full w-full max-w-(--sheet)">
                    <i data-line="v" className="absolute inset-y-0 left-0 hidden w-px origin-top [transform:scaleY(0)] bg-line min-[800px]:block" />
                    <i data-line="v" className="absolute inset-y-0 right-0 hidden w-px origin-bottom [transform:scaleY(0)] bg-line min-[800px]:block" />
                    <i data-line="h" className="absolute inset-x-0 top-[calc(var(--header)-1px)] h-px origin-left [transform:scaleX(0)] bg-line" />
                </div>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div data-mark className="invisible w-[min(72vw,30rem)] origin-top-left">
                    <DotMark panel />
                </div>
                <span className="relative mt-8 h-5 w-16 text-center font-mono text-xs leading-5 text-muted-foreground">
                    {["build", "break", "fix"].map((act) => (
                        <span key={act} data-act className="invisible absolute inset-0">
                            {act}
                        </span>
                    ))}
                </span>
            </div>
        </div>
    )
}
