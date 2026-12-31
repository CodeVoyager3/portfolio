"use client"

import type { ReactNode } from "react"
import { FileText, Send } from "lucide-react"
import { FaGithub, FaLinkedinIn, FaXTwitter, FaYoutube } from "react-icons/fa6"
import { useContact } from "@/components/contact"
import { Section } from "@/components/section"
import { Button, LinkButton } from "@/components/ui-bits"
import { site, socials } from "@/lib/site"

const icons: Record<string, ReactNode> = {
    GitHub: <FaGithub aria-hidden="true" />,
    LinkedIn: <FaLinkedinIn aria-hidden="true" />,
    X: <FaXTwitter aria-hidden="true" />,
    YouTube: <FaYoutube aria-hidden="true" />,
}
const shape = "h-8 w-full [&_svg]:size-3.5"

export function ConnectSection() {
    const openContact = useContact()

    return (
        <Section id="connect" title="Connect">
            <ul className="grid grid-cols-3 gap-2 px-4 py-5 sm:grid-cols-6 sm:px-6">
                <li>
                    <LinkButton href={site.resume} target="_blank" rel="noopener noreferrer" className={shape}>
                        <FileText aria-hidden="true" />
                        Résumé
                    </LinkButton>
                </li>
                <li>
                    <Button onClick={openContact} className={shape}>
                        <Send aria-hidden="true" />
                        Contact
                    </Button>
                </li>
                {socials.map(({ label, href }) => (
                    <li key={label}>
                        <LinkButton href={href} target="_blank" rel="noopener noreferrer" className={shape}>
                            {icons[label]}
                            {label}
                        </LinkButton>
                    </li>
                ))}
            </ul>
        </Section>
    )
}
