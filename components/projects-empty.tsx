import { socials } from "@/lib/site"

export function NoProjects() {
    return (
        <p className="px-5 py-8 text-muted-foreground md:px-7">
            The list isn&apos;t loading right now. Everything is on{" "}
            <a href={socials[0].href} target="_blank" rel="noopener noreferrer" className="link text-foreground">
                my GitHub
            </a>
            .
        </p>
    )
}
