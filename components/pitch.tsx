"use client"

import { useRef, useState } from "react"
import { ActionButton } from "@/components/action"
import { gsap, motionOk, useGSAP } from "@/lib/gsap"

const R = 15
const FRICTION = 0.982
const BOUNCE = 0.72
const MAX_SPEED = 26
/** Share of the pitch height the goal mouth takes up. */
const MOUTH = 0.42

const line = "pointer-events-none absolute border-input"

/** A pitch in the same hairlines as the page. The pointer is the boot. */
export function Pitch() {
    const root = useRef<HTMLDivElement>(null)
    const field = useRef<HTMLDivElement>(null)
    const shoot = useRef<() => void>(() => {})
    const [goals, setGoals] = useState(0)

    useGSAP(
        () => {
            const el = field.current
            const ball = el?.querySelector<HTMLElement>("[data-ball]")
            if (!el || !ball) return

            const s = { x: 0, y: 0, vx: 0, vy: 0, spin: 0, live: true }
            let w = 0
            let h = 0
            let foot: { x: number; y: number; t: number } | null = null

            const paint = () => gsap.set(ball, { x: s.x - R, y: s.y - R, rotation: s.spin })
            const centre = () => {
                Object.assign(s, { x: w / 2, y: h / 2, vx: 0, vy: 0, live: true })
                paint()
            }

            const scored = (side: "left" | "right") => {
                s.live = false
                setGoals((n) => n + 1)
                gsap.timeline()
                    .to(ball, { x: side === "left" ? -R : w - R, autoAlpha: 0, duration: 0.18 })
                    .fromTo(`[data-goal=${side}]`, { x: 0 }, { x: side === "left" ? -5 : 5, duration: 0.09, yoyo: true, repeat: 3 }, 0)
                    .call(centre)
                    .fromTo(ball, { scale: 0 }, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "back.out(2)" }, "+=0.35")
            }

            const step = (_: number, dt: number) => {
                if (!s.live || (!s.vx && !s.vy)) return
                const k = Math.min(dt / 16.67, 2)
                s.x += s.vx * k
                s.y += s.vy * k
                s.spin += s.vx * k * 2.6
                const slow = Math.pow(FRICTION, k)
                s.vx *= slow
                s.vy *= slow
                if (Math.hypot(s.vx, s.vy) < 0.06) s.vx = s.vy = 0

                if (s.y < R || s.y > h - R) {
                    s.y = gsap.utils.clamp(R, h - R, s.y)
                    s.vy *= -BOUNCE
                }
                if (s.x < R || s.x > w - R) {
                    if (Math.abs(s.y - h / 2) < (h * MOUTH) / 2 - R / 2) return scored(s.x < R ? "left" : "right")
                    s.x = gsap.utils.clamp(R, w - R, s.x)
                    s.vx *= -BOUNCE
                }
                paint()
            }

            const kick = (vx: number, vy: number) => {
                const speed = Math.hypot(vx, vy) || 1
                const cap = Math.min(speed, MAX_SPEED) / speed
                s.vx = vx * cap
                s.vy = vy * cap
            }

            // Test the whole path since the last event, so a fast swipe cannot pass through the ball.
            const move = (e: PointerEvent) => {
                const box = el.getBoundingClientRect()
                const now = { x: e.clientX - box.left, y: e.clientY - box.top, t: e.timeStamp }
                const last = foot
                foot = now
                if (!last || !s.live) return
                const dx = now.x - last.x
                const dy = now.y - last.y
                const len2 = dx * dx + dy * dy
                const t = len2 ? gsap.utils.clamp(0, 1, ((s.x - last.x) * dx + (s.y - last.y) * dy) / len2) : 0
                const nx = s.x - (last.x + dx * t)
                const ny = s.y - (last.y + dy * t)
                const gap = Math.hypot(nx, ny)
                if (gap > R + 9) return
                const ms = Math.max(now.t - last.t, 8)
                const power = gsap.utils.clamp(3, MAX_SPEED, (Math.sqrt(len2) / ms) * 11)
                const len = Math.sqrt(len2) || 1
                const g = gap || 1
                kick((dx / len) * power * 0.8 + (nx / g) * power * 0.45, (dy / len) * power * 0.8 + (ny / g) * power * 0.45)
            }
            const lift = () => {
                foot = null
            }

            shoot.current = () => {
                if (!s.live) return
                const right = s.x <= w / 2 + 1
                const aim = h / 2 + gsap.utils.random(-h * MOUTH * 0.62, h * MOUTH * 0.62)
                const dx = (right ? w : 0) - s.x
                const dy = aim - s.y
                const d = Math.hypot(dx, dy)
                const power = Math.max(14, d * 0.03)
                kick((dx / d) * power, (dy / d) * power)
            }

            const resize = new ResizeObserver(([entry]) => {
                w = entry.contentRect.width
                h = entry.contentRect.height
                centre()
            })
            resize.observe(el)
            el.addEventListener("pointermove", move)
            el.addEventListener("pointerleave", lift)
            el.addEventListener("pointercancel", lift)
            gsap.ticker.add(step)
            if (motionOk()) {
                gsap.from("[data-mark]", {
                    scale: 0.6,
                    autoAlpha: 0,
                    duration: 0.9,
                    ease: "power3.out",
                    stagger: 0.08,
                    scrollTrigger: { trigger: el, start: "top 82%", once: true },
                })
            }
            return () => {
                resize.disconnect()
                gsap.ticker.remove(step)
                el.removeEventListener("pointermove", move)
                el.removeEventListener("pointerleave", lift)
                el.removeEventListener("pointercancel", lift)
            }
        },
        { scope: root }
    )

    return (
        <div ref={root}>
            <div ref={field} className="relative h-60 touch-pan-y overflow-hidden select-none sm:h-72">
                <span className={`${line} inset-y-0 left-1/2 border-l`} />
                <span data-mark className={`${line} top-1/2 left-1/2 size-32 -translate-1/2 rounded-full border`} />
                <span data-mark className={`${line} top-[16%] bottom-[16%] left-0 w-[15%] origin-left border border-l-0`} />
                <span data-mark className={`${line} top-[16%] right-0 bottom-[16%] w-[15%] origin-right border border-r-0`} />
                <span data-goal="left" className="pointer-events-none absolute top-[29%] bottom-[29%] left-0 w-1 bg-primary" />
                <span data-goal="right" className="pointer-events-none absolute top-[29%] right-0 bottom-[29%] w-1 bg-primary" />
                <span data-ball aria-hidden="true" className="pointer-events-none absolute top-0 left-0 will-change-transform" style={{ width: R * 2, height: R * 2 }}>
                    <Ball />
                </span>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-3 md:px-7">
                <p className="text-muted-foreground tabular-nums" aria-live="polite">
                    {goals === 0 ? "Run into the ball, or swipe it" : goals === 1 ? "1 goal" : `${goals} goals`}
                </p>
                <ActionButton onClick={() => shoot.current()}>Take a shot</ActionButton>
            </div>
        </div>
    )
}

function Ball() {
    const spokes = [0, 72, 144, 216, 288]
    return (
        <svg viewBox="-16 -16 32 32" className="size-full">
            <circle r="15" fill="#fff" stroke="#10151f" strokeWidth="1.5" />
            <path d="M0-6 5.7-1.9 3.5 4.9-3.5 4.9-5.7-1.9Z" fill="#10151f" />
            {spokes.map((a) => (
                <g key={a} transform={`rotate(${a})`}>
                    <path d="M0-6V-11" stroke="#10151f" strokeWidth="1.5" />
                    <path d="M-4.4-14.2 0-10.6 4.4-14.2Z" fill="#10151f" />
                </g>
            ))}
        </svg>
    )
}
