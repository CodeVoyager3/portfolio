"use client"

import { useRef } from "react"
import { Letters, lettersOf } from "@/components/letters"
import { gsap, useGSAP } from "@/lib/gsap"
import { announceReveal, INTRO_KEY } from "@/lib/intro"
import { build, repair, shatter } from "@/lib/letter-acts"
import { site } from "@/lib/site"

/**
 * First visit only. The page's own rules are drawn, the name is built, broken
 * and fixed, then it travels to its place in the header. Nothing here is
 * thrown away: the lines and the name are the ones the page keeps.
 * Any key or click skips it.
 */
export function Intro() {
    const root = useRef<HTMLDivElement>(null)

    useGSAP(
        () => {
            const html = document.documentElement
            if (html.dataset.intro !== "play" || !root.current) return

            const q = gsap.utils.selector(root)
            const letters = lettersOf(root.current)
            const box = q("[data-word]")[0]
            const acts = q("[data-act]")
            const showAct = (index: number) =>
                acts.forEach((el, i) => gsap.set(el, { autoAlpha: i === index ? 1 : 0 }))

            const finish = () => {
                html.dataset.intro = "done"
                try {
                    sessionStorage.setItem(INTRO_KEY, "1")
                } catch {}
            }

            // Where the wordmark sits in the header, relative to the big word.
            const flight = () => {
                const target = document.querySelector("[data-wordmark]")?.getBoundingClientRect()
                const from = box.getBoundingClientRect()
                if (!target) return { x: 0, y: 0, scale: 1 }
                return {
                    x: target.left - from.left,
                    y: target.top - from.top,
                    scale: target.height / from.height,
                }
            }
            let to = { x: 0, y: 0, scale: 1 }

            gsap.set(box, { autoAlpha: 1 })
            const tl = gsap.timeline({ defaults: { ease: "power3.inOut" }, onComplete: finish })
            tl.fromTo(q("[data-line=v]"), { scaleY: 0 }, { scaleY: 1, duration: 0.8, stagger: 0.06 }, 0)
                .fromTo(q("[data-line=h]"), { scaleX: 0 }, { scaleX: 1, duration: 0.8 }, 0.1)
                .call(showAct, [0], 0.25)
                .add(build(letters), 0.25)
                .call(showAct, [1], 1.15)
                .add(shatter(letters, 1.5), 1.15)
                .call(showAct, [2], 1.6)
                .add(repair(letters), 1.6)
                .call(showAct, [-1], 2.2)
                .call(() => {
                    to = flight()
                    announceReveal()
                }, undefined, 2.25)
                .to(
                    box,
                    {
                        x: () => to.x,
                        y: () => to.y,
                        scale: () => to.scale,
                        duration: 0.8,
                        ease: "power4.inOut",
                    },
                    2.26
                )
                .to(q("[data-ground]"), { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, 2.5)

            const skip = () => {
                if (tl.time() < 2.2) tl.seek(2.2, false)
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
                    <i data-line="v" className="absolute inset-y-0 left-0 hidden w-px origin-top [transform:scaleY(0)] bg-line min-[1080px]:block" />
                    <i data-line="v" className="absolute inset-y-0 left-(--rail) hidden w-px origin-bottom [transform:scaleY(0)] bg-line md:block" />
                    <i data-line="v" className="absolute inset-y-0 right-0 hidden w-px origin-top [transform:scaleY(0)] bg-line min-[1080px]:block" />
                    <i data-line="h" className="absolute inset-x-0 top-(--header) h-px origin-left [transform:scaleX(0)] bg-line" />
                </div>
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span
                    data-word
                    className="wordmark invisible origin-top-left text-[clamp(3.75rem,16vw,10rem)]"
                >
                    <Letters text={site.shortName} />
                </span>
                <span className="relative mt-5 h-7 w-20 text-center text-lg text-muted-foreground">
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
