export const site = {
    /** Public address, used for share images, the sitemap and robots.txt. */
    url: "https://amritesh.vercel.app",
    name: "Amritesh Kumar Rai",
    shortName: "Amritesh",
    roles: ["Full-stack AI engineer", "Open-source contributor", "CS student at MAIT"],
    avatar: "https://github.com/CodeVoyager3.png",
    resume: "/api/resume",
    /** Cal.com event the "Book a call" buttons open. */
    booking: "https://cal.com/amritesh-tricue/15min",
    githubUser: "CodeVoyager3",
    coffee: "https://buymeacoffee.com/amritesh-dev",
} as const

export const socials = [
    { label: "GitHub", href: "https://github.com/CodeVoyager3" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/amritesh-dev" },
    { label: "X", href: "https://x.com/Amritesh37151" },
    { label: "YouTube", href: "https://www.youtube.com/@amriteshkumarrai9405" },
] as const

/** Shown on the home page, in this order. Demos live in public/projects. */
export const featured = [
    {
        id: "eigenplot",
        repo: "EigenPlot",
        name: "EigenPlot",
        summary: "A graphing calculator that understands plain words, with a C++ engine running in the browser.",
        live: "https://eigenplot.vercel.app/calculator",
        code: "https://github.com/CodeVoyager3/EigenPlot",
        demo: "Typing “circle with radius 4” into EigenPlot, adding a sine wave and dragging its sliders",
        tech: ["Next.js", "C++", "WebAssembly", "PostgreSQL"],
    },
    {
        id: "cortex",
        repo: "CORTEX",
        name: "CORTEX",
        summary: "Shows what a pull request can break before you merge it, by following every caller of the code it changes.",
        live: "https://cortex-ten-umber.vercel.app",
        code: "https://github.com/CodeVoyager3/CORTEX",
        demo: "CORTEX following one changed function through the files that call it, then scoring the risk",
        tech: ["TypeScript", "Next.js", "Express", "PostgreSQL"],
    },
] as const
