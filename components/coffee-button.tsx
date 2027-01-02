"use client"

import { useCoffee } from "@/components/coffee"
import { site } from "@/lib/site"

/**
 * In Buy Me a Coffee's own yellow. On hover the cup tips and steams. A real link, so it
 * opens in a new tab on request and works without the pop-up.
 */
export function CoffeeButton() {
    const openCoffee = useCoffee()

    return (
        <a
            href={site.coffee}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                e.preventDefault()
                openCoffee()
            }}
            className="group/coffee inline-flex h-10 items-center gap-2.5 rounded-lg border border-black/15 bg-[#ffdd00] pr-4 pl-3 text-[0.8125rem] font-semibold tracking-[-0.01em] whitespace-nowrap text-[#0d0c22] shadow-[inset_0_1px_0_#ffffffa6,0_1px_2px_#0000001f] transition-[transform,box-shadow,background-color] duration-200 hover:-translate-y-px hover:bg-[#ffe333] hover:shadow-[inset_0_1px_0_#ffffffa6,0_6px_16px_-6px_#e0b80099] active:translate-y-0 active:scale-[0.98] motion-reduce:transform-none"
        >
            <svg viewBox="0 0 24 26" fill="none" aria-hidden="true" className="h-[1.375rem] w-5 overflow-visible">
                <g stroke="#0d0c22" strokeWidth="1.5" strokeLinecap="round" className="coffee-steam">
                    <path d="M8 6.2c-1.2-1.3 1.2-2.3 0-3.7" />
                    <path d="M12.4 6.2c-1.2-1.3 1.2-2.3 0-3.7" />
                </g>
                <g strokeWidth="1.6" stroke="#0d0c22" strokeLinejoin="round" className="origin-[10px_22px] transition-transform duration-300 ease-out group-hover/coffee:-rotate-[7deg] motion-reduce:transform-none">
                    <path d="M16.6 12h1.5a3.1 3.1 0 0 1 0 6.2h-2.3" />
                    <path fill="#fff" d="M3.6 9.6h13.2v8a5 5 0 0 1-5 5H8.6a5 5 0 0 1-5-5z" />
                    <path fill="#8a5a2b" stroke="none" d="M4.4 13h11.6v4.6a4.2 4.2 0 0 1-4.2 4.2H8.6a4.2 4.2 0 0 1-4.2-4.2z" />
                </g>
            </svg>
            Buy me a coffee
        </a>
    )
}
