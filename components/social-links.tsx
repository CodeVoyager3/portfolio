import { FaGithub, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { socials } from "@/lib/site"

const icons = { GitHub: FaGithub, LinkedIn: FaLinkedinIn, X: FaXTwitter, YouTube: FaYoutube }

export function SocialLinks() {
    return (
        <ul className="-mx-2 flex">
            {socials.map(({ label, href }) => {
                const Icon = icons[label]
                return (
                    <li key={label}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={label}
                                    className="flex size-10 items-center justify-center rounded-md text-muted-foreground transition-[color,transform] duration-200 hover:-translate-y-0.5 hover:text-foreground"
                                >
                                    <Icon className="size-[1.125rem]" aria-hidden="true" />
                                </a>
                            </TooltipTrigger>
                            <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                    </li>
                )
            })}
        </ul>
    )
}
