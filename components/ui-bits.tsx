import type { ComponentProps, ReactNode } from "react"
import { cn } from "@/lib/utils"

/** The two button shapes and one tag shape used across the site. */
const button =
    "inline-flex items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97] disabled:opacity-60"
const looks = {
    solid: "h-7 bg-primary px-2.5 text-xs text-primary-foreground hover:bg-primary/85",
    outline:
        "h-7 border border-line bg-card px-2.5 text-xs text-foreground hover:border-foreground/30 hover:bg-secondary",
}
type Look = { look?: keyof typeof looks }

export function LinkButton({ look = "outline", className, ...props }: ComponentProps<"a"> & Look) {
    return <a className={cn(button, looks[look], className)} {...props} />
}

export function Button({ look = "outline", className, ...props }: ComponentProps<"button"> & Look) {
    return <button type="button" className={cn(button, looks[look], className)} {...props} />
}

export function Tag({ icon, children, className }: { icon?: ReactNode; children: ReactNode; className?: string }) {
    return (
        <span className={cn("inline-flex h-[1.625rem] items-center gap-1.5 rounded-md border border-line bg-card px-2 text-xs font-medium", className)}>
            {icon}
            {children}
        </span>
    )
}
