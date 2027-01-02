"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useClerk } from "@clerk/nextjs"
import { ArrowUpRight, LogOut } from "lucide-react"
import { DotMark } from "@/components/dot-mark"
import { ThemeButton, useThemeSwitch } from "@/components/theme-button"
import { cn } from "@/lib/utils"

const tabs = [
    { href: "/admin", label: "Overview" },
    { href: "/admin/books", label: "Books" },
    { href: "/admin/github", label: "Projects" },
    { href: "/admin/resume", label: "Résumé" },
]

export function AdminHeader() {
    const pathname = usePathname()
    const router = useRouter()
    const { signOut } = useClerk()
    const theme = useThemeSwitch()

    return (
        <header className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-md">
            <div className="flex h-(--header) items-center justify-between gap-3 pr-2 pl-4 sm:pr-4 sm:pl-6">
                <Link href="/admin" aria-label="Admin overview" className="flex items-center gap-3 py-3">
                    <span className="block w-[5.625rem]">
                        <DotMark />
                    </span>
                    <span className="rounded-sm bg-secondary px-1.5 font-mono text-[0.6875rem] leading-5 text-muted-foreground">admin</span>
                </Link>
                <div className="flex items-center gap-1 text-[0.8125rem] text-muted-foreground">
                    <Link href="/" target="_blank" className="flex items-center gap-1 px-2 py-2 transition-colors hover:text-foreground">
                        View site
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </Link>
                    <ThemeButton {...theme} />
                    <button
                        type="button"
                        onClick={async () => {
                            await signOut()
                            router.push("/")
                        }}
                        aria-label="Sign out"
                        title="Sign out"
                        className="flex size-8 items-center justify-center rounded-md transition-colors hover:bg-secondary hover:text-foreground"
                    >
                        <LogOut className="size-4" aria-hidden="true" />
                    </button>
                </div>
            </div>
            <nav aria-label="Admin" className="flex gap-5 px-4 text-[0.8125rem] sm:px-6">
                {tabs.map(({ href, label }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={pathname === href ? "page" : undefined}
                        className={cn(
                            "-mb-px border-b py-2.5 transition-colors hover:text-foreground",
                            pathname === href ? "border-foreground text-foreground" : "border-transparent text-muted-foreground"
                        )}
                    >
                        {label}
                    </Link>
                ))}
            </nav>
        </header>
    )
}
