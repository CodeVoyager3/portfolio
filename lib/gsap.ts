"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useGSAP } from "@gsap/react"

gsap.registerPlugin(ScrollTrigger, useGSAP)

/** Media query every non-essential animation is gated behind. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)"

export const motionOk = () => window.matchMedia(MOTION_OK).matches

export { gsap, ScrollTrigger, useGSAP }
