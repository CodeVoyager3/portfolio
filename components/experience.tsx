"use client"

import { useState } from "react"
import { AnimatePresence, motion } from "motion/react"
import { ArrowUpRight, Boxes, Monitor, ShieldCheck, ShoppingCart, ChevronRight } from "lucide-react"
import { BlurFade } from "@/components/motion/animated-group"
import { AnimatedBadge } from "@/components/motion/animated-badge"
import { Magnetic } from "@/components/motion/magnetic"
import { NumberTicker } from "@/components/motion/number-ticker"
import { TiltCard } from "@/components/motion/tilt-card"
import { SectionHeading } from "@/components/ui/section-heading"
import { PipThinkingSticker } from "@/components/sticker-decor"
import { useHoverCapable } from "@/lib/hooks/use-hover-capable"

const stats = [
    { value: 24, label: "Pages & API routes" },
    { value: 32, label: "ERP commerce modules" },
    { value: 100, suffix: "+", label: "Vehicle fitments" },
]

const highlights = [
    {
        icon: ShoppingCart,
        title: "Dual-Channel B2C & B2B Platform",
        body: "24 storefront pages, 24 API routes, and 47 modular React components synced with a 32-module ERP console.",
    },
    {
        icon: Boxes,
        title: "3 Bulk Listing Pipelines",
        body: "Factory Item Master sync, Custom Bulk Wizard with auto-save recovery, and live CSV import with 3-tier packaging & B2B MOQ pricing.",
    },
    {
        icon: Monitor,
        title: "Storefront Studio CMS",
        body: "Real-time postMessage iframe preview across desktop, tablet, and mobile for zero-code editing of heroes, coupons, FAQs, and shipping rules.",
    },
    {
        icon: ShieldCheck,
        title: "Checkout, Auth & SEO",
        body: "Razorpay + COD with server-side GST parity, 100+ vehicle fitment filters, Google OAuth / Supabase JWT, RBAC, JSON-LD, and sitemaps.",
    },
]

const pipeline = ["Factory Sync", "Bulk Wizard", "Studio CMS", "Fitment Filter", "Razorpay + COD"]

const icon = (slug: string) => `https://cdn.simpleicons.org/${slug}`

const tech = [
    { name: "Next.js 16", icon: icon("nextdotjs") },
    { name: "React 19", icon: icon("react") },
    { name: "TypeScript", icon: icon("typescript") },
    { name: "PostgreSQL", icon: icon("postgresql") },
    { name: "Prisma", icon: icon("prisma") },
    { name: "Supabase", icon: icon("supabase") },
    { name: "Tailwind CSS", icon: icon("tailwindcss") },
    { name: "Framer Motion", icon: icon("framer") },
    { name: "Razorpay", icon: icon("razorpay") },
    { name: "PWA", icon: icon("pwa") },
]

/* ------------------- Aceternity "Hover Border Gradient" (lite) ------------------- */
function GradientPill({ children }: { children: React.ReactNode }) {
    return (
        <span className="relative inline-flex overflow-hidden rounded-full p-px">
            <motion.span
                aria-hidden
                className="absolute -inset-[200%] opacity-70"
                style={{ background: "conic-gradient(from 0deg, transparent 0 70%, #ea580c 90%, transparent 100%)" }}
                animate={{ rotate: 360 }}
                transition={{ duration: 4, ease: "linear", repeat: Infinity }}
            />
            <span className="relative inline-flex items-center gap-1 rounded-full bg-white dark:bg-[#0a0a0a] px-3 py-1 text-xs font-medium text-black/80 dark:text-white/90 hover:text-orange-600 dark:hover:text-orange-400 transition-colors">
                {children}
            </span>
        </span>
    )
}

/* ---------------------- Logo Marquee (matching About section, pauses on hover) ------------------- */
function TechMarquee() {
    const items = [...tech, ...tech]
    return (
        <div className="group relative overflow-hidden pt-2 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div className="flex w-max items-center gap-8 sm:gap-11 pr-8 sm:pr-11 animate-[exp-marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]">
                {items.map((t, i) => (
                    <span
                        key={`${t.name}-${i}`}
                        aria-hidden={i >= tech.length || undefined}
                        className="inline-flex shrink-0 items-center gap-2 text-neutral-500 dark:text-neutral-400 whitespace-nowrap"
                    >
                        <span
                            aria-hidden="true"
                            className="block h-[18px] w-[18px] sm:h-5 sm:w-5 shrink-0 bg-current [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain]"
                            style={{
                                maskImage: `url("${t.icon}")`,
                                WebkitMaskImage: `url("${t.icon}")`,
                            }}
                        />
                        <span className="text-[13px] sm:text-sm font-medium tracking-tight">
                            {t.name}
                        </span>
                    </span>
                ))}
            </div>
            <style>{`@keyframes exp-marquee { to { transform: translateX(-50%); } }`}</style>
        </div>
    )
}

export function ExperienceSection() {
    const [logoFailed, setLogoFailed] = useState(false)
    const [hovered, setHovered] = useState<number | null>(null)
    const canHover = useHoverCapable()

    return (
        <section className="w-full mb-16">
            <BlurFade delay={0}>
                <div className="relative">
                    <PipThinkingSticker
                        size={48}
                        peel
                        className="absolute -top-5 right-0 sm:-top-6 sm:-right-6 rotate-12 z-20 sm:scale-125 origin-bottom-left"
                        aria-label="Thinking sticker"
                    />
                    <SectionHeading eyebrow="01" title="Experience" />
                </div>
            </BlurFade>

            <BlurFade delay={0.1}>
                <TiltCard
                    max={2}
                    glare={false}
                    className="relative rounded-2xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0a0a0a] transition-all duration-300 hover:border-black/25 dark:hover:border-white/25 overflow-hidden"
                >
                    <div
                        aria-hidden
                        className="pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full bg-orange-500/10 blur-3xl"
                    />

                    <div className="relative p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
                        {/* Header */}
                        <div className="flex flex-col gap-3">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
                                    <Magnetic strength={0.25}>
                                        <div className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-xl bg-black flex items-center justify-center overflow-hidden border border-black/10 dark:border-white/15 shadow-sm">
                                            {logoFailed ? (
                                                <span className="text-base font-bold tracking-wide text-orange-600 dark:text-orange-400">P</span>
                                            ) : (
                                                <img
                                                    src="/logos/plotarmour.jpg"
                                                    alt="PlotArmour logo"
                                                    className="w-full h-full object-cover"
                                                    onError={() => setLogoFailed(true)}
                                                />
                                            )}
                                        </div>
                                    </Magnetic>

                                    <div className="min-w-0">
                                        <h3 className="text-[15px] sm:text-lg font-semibold text-black/90 dark:text-white leading-snug">
                                            Full-Stack Software Engineer
                                        </h3>
                                        <p className="text-xs sm:text-[13px] text-neutral-500 dark:text-neutral-400 mt-0.5 truncate">
                                            CarXen B2C &amp; B2B E-Commerce + ERP Commerce Module
                                        </p>
                                    </div>
                                </div>

                                <AnimatedBadge
                                    status="neutral"
                                    size="sm"
                                    showIcon={false}
                                    className="hidden sm:inline-flex self-start shrink-0 tabular-nums bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 text-neutral-600 dark:text-neutral-300 font-medium"
                                >
                                    Feb 2026 – Present
                                </AnimatedBadge>
                            </div>

                            {/* Company + Status Meta Row */}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-2">
                                    <Magnetic strength={0.25}>
                                        <a href="https://www.plotarmour.in/" target="_blank" rel="noopener noreferrer">
                                            <GradientPill>
                                                PlotArmour
                                                <ArrowUpRight className="w-3 h-3" />
                                            </GradientPill>
                                        </a>
                                    </Magnetic>
                                    <AnimatedBadge status="success" size="sm" showIcon={false}>
                                        Present
                                    </AnimatedBadge>
                                </div>

                                <AnimatedBadge
                                    status="neutral"
                                    size="sm"
                                    showIcon={false}
                                    className="sm:hidden shrink-0 tabular-nums bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 text-neutral-600 dark:text-neutral-300 font-medium"
                                >
                                    Feb 2026 – Present
                                </AnimatedBadge>
                            </div>
                        </div>

                        {/* Summary */}
                        <p className="text-[14px] sm:text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-300">
                            Architected and delivered the{" "}
                            <strong className="text-black/80 dark:text-white font-medium">CarXen</strong> dual-channel B2C Retail &amp; B2B Wholesale
                            e-commerce platform alongside a <strong className="text-black/80 dark:text-white font-medium">32-module ERP Commerce console</strong>.
                        </p>

                        {/* Stats */}
                        <div className="grid grid-cols-3 divide-x divide-black/5 dark:divide-white/10 rounded-xl border border-black/5 dark:divide-white/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02]">
                            {stats.map((s) => (
                                <div key={s.label} className="min-w-0 flex flex-col items-center justify-start px-2 sm:px-3 py-3 text-center">
                                    <NumberTicker
                                        value={s.value}
                                        suffix={s.suffix}
                                        duration={0.8}
                                        className="text-base sm:text-xl font-bold font-mono tracking-tight text-orange-600 dark:text-orange-400"
                                    />
                                    <p className="mt-1 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 leading-tight">
                                        {s.label}
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Highlights — Aceternity "Hover Effect" (sliding highlight on hover-capable devices) */}
                        <div
                            className="grid grid-cols-1 sm:grid-cols-2 divide-y divide-black/5 dark:divide-white/5 sm:divide-y-0 sm:gap-1"
                            onMouseLeave={() => setHovered(null)}
                        >
                            {highlights.map((h, i) => {
                                const Icon = h.icon
                                return (
                                    <div
                                        key={h.title}
                                        className="relative py-2.5 sm:p-1 first:pt-0 last:pb-0 sm:first:pt-1 sm:last:pb-1"
                                        onMouseEnter={() => canHover && setHovered(i)}
                                    >
                                        <AnimatePresence>
                                            {canHover && hovered === i && (
                                                <motion.span
                                                    layoutId="exp-hover-bg"
                                                    className="absolute inset-0 rounded-xl bg-orange-500/[0.07] dark:bg-orange-500/10 ring-1 ring-orange-500/20"
                                                    initial={{ opacity: 0 }}
                                                    animate={{ opacity: 1, transition: { duration: 0.15 } }}
                                                    exit={{ opacity: 0, transition: { duration: 0.15, delay: 0.1 } }}
                                                />
                                            )}
                                        </AnimatePresence>
                                        <div className="relative flex items-start gap-3 rounded-xl sm:p-2.5">
                                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600 dark:text-orange-400 mt-0.5">
                                                <Icon className="h-4 w-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="text-[14px] sm:text-sm font-semibold text-black/90 dark:text-white">{h.title}</h4>
                                                <p className="mt-0.5 text-[13px] sm:text-xs leading-relaxed text-neutral-500 dark:text-neutral-400">{h.body}</p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* Pipeline */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 border-t border-black/5 dark:border-white/5 text-[11px] font-medium text-neutral-500 dark:text-neutral-400 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            {pipeline.map((p, i) => (
                                <motion.span
                                    key={p}
                                    initial={{ opacity: 0, x: -6 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.08 }}
                                    className="inline-flex shrink-0 items-center gap-1.5"
                                >
                                    <span className="rounded-md bg-black/5 dark:bg-white/5 px-2.5 py-1 text-black/75 dark:text-white/85 whitespace-nowrap">{p}</span>
                                    {i < pipeline.length - 1 && <ChevronRight className="h-3 w-3 text-orange-500/70 shrink-0" />}
                                </motion.span>
                            ))}
                        </div>

                        {/* Tech marquee */}
                        <TechMarquee />
                    </div>
                </TiltCard>
            </BlurFade>
        </section>
    )
}