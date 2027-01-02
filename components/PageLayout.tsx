import type { ReactNode } from "react"
import { CoffeeProvider } from "@/components/coffee"
import { ContactProvider } from "@/components/contact"
import { Footer } from "@/components/footer"
import { SiteHeader } from "@/components/site-header"

export default function PageLayout({ children }: { children: ReactNode }) {
    return (
        <CoffeeProvider>
            <ContactProvider>
                <div className="gutters" aria-hidden="true" />
                <div className="sheet flex min-h-screen flex-col">
                    <SiteHeader />
                    <main className="grow">{children}</main>
                    <Footer />
                </div>
            </ContactProvider>
        </CoffeeProvider>
    )
}
