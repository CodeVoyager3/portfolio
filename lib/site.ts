export const site = {
    /** Public address, used for share images, the sitemap and robots.txt. */
    url: "https://amritesh.vercel.app",
    name: "Amritesh Kumar Rai",
    shortName: "Amritesh",
    roles: ["Full-stack AI engineer", "Open-source contributor", "CS student at MAIT"],
    avatar: "https://github.com/CodeVoyager3.png",
    /** The LinkedIn photo. Replace public/portrait.webp when it changes there. */
    portrait: "/portrait.webp",
    resume: "/api/resume",
    /** Cal.com event the "Book a call" buttons open. */
    booking: "https://cal.com/amritesh-tricue/15min",
    githubUser: "CodeVoyager3",
    coffee: "https://buymeacoffee.com/amriteshkuy",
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

export interface TeamProject {
    id: string
    name: string
    /** What it was built for. */
    event: string
    summary: string
    tech: string[]
    /** Left out when the repository is private. */
    code?: string
    /** Describes public/projects/<id>.mp4. Add it with the video. */
    demo?: string
}

/** Listed on /projects under the featured ones, in this order. All built in a team. */
export const teamProjects: TeamProject[] = [
    {
        id: "unified-hrms",
        name: "Unified HRMS",
        event: "MCD hackathon prototype",
        summary: "Staff management for Delhi’s municipal corporation, with attendance, grievances, payroll and a separate dashboard for each of four roles.",
        tech: ["React", "Express", "MongoDB", "Node.js"],
        demo: "Unified HRMS with sample data: a worker reports a blocked drain, the inspector resolves it, and the commissioner compares zones and finances",
    },
    {
        id: "itantra",
        name: "iTantra",
        event: "Smart India Hackathon 2026",
        summary: "An Android app for disasters without phone signal. Phones pass SOS alerts and voice messages to each other over Bluetooth and Wi‑Fi Direct, in 10 languages.",
        tech: ["Kotlin", "Jetpack Compose", "ONNX Runtime"],
        code: "https://github.com/helo-ayush/iTantra",
        demo: "Two phones in flight mode using iTantra: one sends an SOS, the other finds it on a map, and they talk in Hindi and English with live translation",
    },
    {
        id: "medichain",
        name: "MediChain",
        event: "Code Veda 2.0",
        summary: "Encrypted medical records that live in the patient’s own wallet. Patients choose who can open each one and for how long, and insurers can check that it is genuine.",
        tech: ["React", "Spring Boot", "Solidity", "PostgreSQL"],
        demo: "MediChain with sample data: a doctor issues an encrypted record, the patient shares it for a day, the doctor opens it, and an insurer verifies it",
    },
    {
        id: "satquery-ai",
        name: "SatQuery AI",
        event: "Smart India Hackathon 2026",
        summary: "Ask questions about satellite images in plain language. An orchestrator checks the images, picks a model for the question and keeps a full trace of each step.",
        tech: ["Next.js", "FastAPI", "Python", "ONNX Runtime"],
    },
    {
        id: "krishi-rakshak",
        name: "Krishi Rakshak",
        event: "Team project",
        summary: "A crop health app for farmers in six languages, with a community board for reporting diseases nearby.",
        tech: ["React", "TypeScript", "Supabase", "Tailwind CSS"],
        code: "https://github.com/CodeVoyager3/Krishi-Rakshak",
    },
]
