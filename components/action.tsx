import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

const base =
    "group/action inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-[0.9375rem] font-medium transition-[background-color,border-color,transform] duration-200 active:scale-[0.97]"
const looks = {
    solid: "bg-primary text-primary-foreground hover:bg-primary/85",
    outline: "border border-input hover:border-foreground/50 hover:bg-secondary",
}

type Look = { look?: keyof typeof looks }

export function ActionLink({ look = "outline", className, ...props }: ComponentProps<"a"> & Look) {
    return <a className={cn(base, looks[look], className)} {...props} />
}

export function ActionButton({ look = "outline", className, ...props }: ComponentProps<"button"> & Look) {
    return <button type="button" className={cn(base, looks[look], className)} {...props} />
}
