"use client"

import { gsap } from "@/lib/gsap"

/**
 * The site's one signature move, taken from the line in the hero: letters get
 * built, broken and fixed. The intro, the wordmark, the hero and the footer all
 * use these three acts, so tune them here.
 */
export type LetterAct = "build" | "break" | "fix"

/** Letters drop in one at a time and stack up. */
export function build(letters: Element[]) {
    return gsap.fromTo(
        letters,
        { yPercent: -70, rotation: (i) => (i % 2 ? 9 : -9), autoAlpha: 0 },
        {
            yPercent: 0,
            rotation: 0,
            autoAlpha: 1,
            duration: 0.5,
            ease: "back.out(1.8)",
            stagger: 0.045,
        }
    )
}

/** Letters are knocked out of line and stay there. */
export function shatter(letters: Element[], force = 1) {
    return gsap.to(letters, {
        xPercent: () => gsap.utils.random(-22, 22) * force,
        yPercent: () => gsap.utils.random(-34, 34) * force,
        rotation: () => gsap.utils.random(-26, 26) * force,
        duration: 0.16,
        ease: "power3.out",
    })
}

/** Letters spring back to where they belong. */
export function repair(letters: Element[]) {
    return gsap.to(letters, {
        xPercent: 0,
        yPercent: 0,
        rotation: 0,
        autoAlpha: 1,
        duration: 0.7,
        ease: "elastic.out(1, 0.55)",
        stagger: { each: 0.02, from: "random" },
    })
}

/**
 * Plays one act on its own, always ending with the word readable. It clears
 * whatever was running first; the acts themselves must not overwrite, or
 * chaining them would cancel the earlier ones.
 */
export function playAct(act: LetterAct, letters: Element[]) {
    gsap.killTweensOf(letters)
    if (act === "build") {
        gsap.set(letters, { xPercent: 0 })
        return build(letters)
    }
    if (act === "break") {
        return gsap
            .timeline()
            .add(shatter(letters))
            .add(repair(letters), "+=0.28")
    }
    // fix: the word sags at one end, then is levelled.
    return gsap
        .timeline()
        .to(letters, {
            yPercent: (i) => i * 9,
            rotation: (i) => 4 + i * 3,
            duration: 0.18,
            ease: "power2.out",
        })
        .add(repair(letters), "+=0.16")
}
