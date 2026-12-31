import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Providers } from "@/components/providers";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });

// static file in /public: served with Content-Length, which X's card crawler needs
const shareImage = { url: "/og/home.jpg", width: 1200, height: 630, alt: `${site.name} — ${site.tagline}`, type: "image/jpeg" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s · ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: ["AI ecosystem", "AI agents", "AI assistant", "connected intelligence", "AI finance", "AI infrastructure"],
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [shareImage],
    // no fixed og:url: it made every shared link (including ?v=2) resolve to the homepage's cached card
  },
  twitter: { card: "summary_large_image", site: "@obsidrun", creator: "@obsidrun", title: `${site.name} — ${site.tagline}`, description: site.description, images: [shareImage] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#000000", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only z-[100] rounded-full bg-lime px-4 py-2 text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
          Skip to content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
