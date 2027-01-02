import { cn } from "@/lib/utils"

interface SwitchProps {
    checked: boolean
    onChange: (checked: boolean) => void
    label: string
    disabled?: boolean
}

export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={() => onChange(!checked)}
            className={cn(
                // The tap area is larger than the switch itself.
                "relative h-[1.125rem] w-8 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 after:absolute after:-inset-x-5 after:-inset-y-2 disabled:cursor-default disabled:opacity-50",
                checked ? "border-foreground bg-foreground" : "border-input bg-secondary enabled:hover:border-foreground/40"
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    "absolute top-1/2 left-0.5 size-3 -translate-y-1/2 rounded-full transition-[translate,background-color] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
                    checked ? "translate-x-3.5 bg-background" : "bg-muted-foreground"
                )}
            />
        </button>
    )
}
