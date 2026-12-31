import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { CursorWrapper } from "@/components/cursor-wrapper";
import { SmoothScroll } from "@/components/smooth-scroll";
import { introScript } from "@/lib/intro";
import { site } from "@/lib/site";

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

// Dates, counts, tags and the contribution graph.
const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Amritesh | Full Stack Developer",
  description: "Portfolio of Amritesh Kumar Rai - Full Stack Developer",
  openGraph: {
    title: "Amritesh | Full Stack Developer",
    description: "Portfolio of Amritesh Kumar Rai - Full Stack Developer",
    url: site.url,
    siteName: "Amritesh Portfolio",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Amritesh Portfolio",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Amritesh | Full Stack Developer",
    description: "Portfolio of Amritesh Kumar Rai - Full Stack Developer",
    images: ["/og-image.png"],
  },
  metadataBase: new URL(site.url),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
        <Providers>
          <SmoothScroll />
          {children}
          <CursorWrapper />
        </Providers>
      </body>
    </html>
  );
}
