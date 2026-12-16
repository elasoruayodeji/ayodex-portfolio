import type { Metadata, Viewport } from "next";
import { Instrument_Serif } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { BackToTop } from "@/components/BackToTop";
import { StudioAssistant } from "@/components/StudioAssistant";
import { StructuredData } from "@/components/StructuredData";
import { MotionProvider } from "@/components/MotionProvider";
import { RouteScrollReset } from "@/components/RouteScrollReset";
import { site } from "@/lib/site";

/*
 * One expressive face, used only for the motto and a few short accents.
 * Italic only, single weight: it is an accent, not a second type system.
 */
const accent = Instrument_Serif({
  variable: "--font-accent-face",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "AYODEX Labs · Independent developer & creative technologist",
    template: "%s | AYODEX Labs",
  },
  description:
    "Elasoru Solomon Ayodeji, building as AYODEX Labs. Websites, storefronts, web applications and digital experiments, designed carefully and shipped.",
  applicationName: "AYODEX Labs",
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  keywords: [
    "AYODEX Labs",
    "Elasoru Solomon Ayodeji",
    "independent developer Nigeria",
    "web developer Lagos",
    "frontend engineer",
    "portfolio",
    "Next.js developer",
    "e-commerce development",
  ],
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: site.logo, sizes: "1600x1600", type: "image/jpeg" },
    ],
    shortcut: [{ url: site.logo, type: "image/jpeg" }],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
      { url: site.logo, sizes: "1600x1600", type: "image/jpeg" },
    ],
  },
  openGraph: {
    type: "website",
    siteName: "AYODEX Labs.",
    locale: "en_NG",
    url: "/",
    title: "AYODEX Labs · I build. I design. I experiment.",
    description:
      "Independent developer and creative technologist in Nigeria. Websites, storefronts, web applications and digital experiments.",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "AYODEX Labs · I build. I design. I experiment.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AYODEX Labs · I build. I design. I experiment.",
    description:
      "Independent developer and creative technologist in Nigeria. Websites, storefronts, web applications and digital experiments.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={accent.variable}>
      <body>
        <StructuredData />
        <MotionProvider>
          <RouteScrollReset />
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <SiteHeader />
          <main id="main">{children}</main>
          <SiteFooter />
          <BackToTop />
          <StudioAssistant />
        </MotionProvider>
      </body>
    </html>
  );
}
