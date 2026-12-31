import type { ReactNode } from "react"
import { Logo } from "@/components/logo"

interface EntryProps {
    logo: string
    name: string
    href: string
    detail: string
    when: string
    dark?: boolean
    children?: ReactNode
}

/** A logo, a name, a line of detail and a date: jobs and schools. */
export function Entry({ logo, name, href, detail, when, dark, children }: EntryProps) {
    return (
        <article className="border-line px-4 py-5 not-first:border-t sm:px-6">
            <div className="flex items-center gap-3">
                <Logo src={logo} name={name} className={dark ? "bg-black" : ""} />
                <div className="grid min-w-0 grow items-baseline gap-x-4 sm:grid-cols-[minmax(0,1fr)_auto]">
                    <h3 className="text-[0.9375rem] leading-5 font-semibold tracking-tight">
                        <a href={href} target="_blank" rel="noopener noreferrer" className="link">
                            {name}
                        </a>
                    </h3>
                    <p className="font-mono text-xs text-muted-foreground max-sm:order-last max-sm:mt-0.5">{when}</p>
                    <p className="text-[0.8125rem] leading-5 text-muted-foreground sm:col-span-2">{detail}</p>
                </div>
            </div>
            {children}
        </article>
    )
}
