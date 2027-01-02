export interface Book {
    id: string
    title: string
    author: string
    /** One line on what it covers, shown when the book is pulled out. */
    about: string
    /** Spine colour, its text colour and its width in px. */
    color: string
    textColor: string
    thickness: number
}

/**
 * The reading list from the Winter Arc tracker. None of these show on the site until
 * they are marked as read in /admin/books. Each needs a cover at public/books/<id>.webp.
 */
export const books: Book[] = [
    {
        id: "aie", title: "AI Engineering", author: "Chip Huyen",
        about: "Building applications on foundation models: evaluation, prompting, RAG, agents, finetuning and inference.",
        color: "#2c3e50", textColor: "#fafaf9", thickness: 42,
    },
    {
        id: "hollm", title: "Hands-On Large Language Models", author: "Alammar and Grootendorst",
        about: "How language models work and how to put them to use, explained with diagrams.",
        color: "#9f4a2a", textColor: "#fafaf9", thickness: 46,
    },
    {
        id: "agents", title: "An Illustrated Guide to AI Agents", author: "Grootendorst and Alammar",
        about: "AI agents explained through pictures, along with reasoning, multimodal and diffusion LLMs.",
        color: "#3f5268", textColor: "#fafaf9", thickness: 40,
    },
    {
        id: "evals", title: "Evals for AI Engineers", author: "Shankar and Husain",
        about: "Measuring AI applications systematically, and using the results to improve them.",
        color: "#8a3420", textColor: "#fafaf9", thickness: 38,
    },
    {
        id: "vibe", title: "Beyond Vibe Coding", author: "Addy Osmani",
        about: "Where programming is going with AI, and how to bring real engineering experience to it.",
        color: "#6b1d28", textColor: "#fafaf9", thickness: 36,
    },
    {
        id: "scratch", title: "Build a Large Language Model (From Scratch)", author: "Sebastian Raschka",
        about: "Coding a GPT-style model step by step, from tokenising text to pretraining and finetuning.",
        color: "#1c1218", textColor: "#f4ebd0", thickness: 42,
    },
    {
        id: "dmls", title: "Designing Machine Learning Systems", author: "Chip Huyen",
        about: "An iterative process for production-ready ML: data, features, deployment and monitoring.",
        color: "#6e4e37", textColor: "#fafaf9", thickness: 44,
    },
    {
        id: "multi", title: "Designing Multi-Agent Systems", author: "Victor Dibia",
        about: "Principles, patterns and working code for AI agents that solve problems together.",
        color: "#462b7c", textColor: "#fafaf9", thickness: 40,
    },
    {
        id: "apps", title: "Building Applications with AI Agents", author: "Michael Albada",
        about: "Designing and building agent systems, from a single agent to many working together.",
        color: "#4f463d", textColor: "#fafaf9", thickness: 42,
    },
    {
        id: "inference", title: "Inference Engineering", author: "Philip Kiely",
        about: "Serving AI models in production, and making them faster and cheaper to run.",
        color: "#0e9e54", textColor: "#ffffff", thickness: 38,
    },
    {
        id: "mlsdi", title: "Machine Learning System Design Interview", author: "Aminian and Xu",
        about: "Working through ML system design questions step by step, such as visual search and recommendations.",
        color: "#164c8f", textColor: "#fafaf9", thickness: 40,
    },
]

export const coverOf = (id: string) => `/books/${id}.webp`

/** The books with these ids, in the order of the ids. Ids no longer on the list are skipped. */
export function pickBooks(ids: string[]): Book[] {
    return ids.flatMap((id) => books.find((book) => book.id === id) ?? [])
}
