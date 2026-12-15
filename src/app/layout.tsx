import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Bagel_Fat_One, Newsreader } from "next/font/google";
import { MailButton } from "@/components/MailButton";
import { SiteBackground } from "@/components/SiteBackground";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const bagel = Bagel_Fat_One({ variable: "--font-bagel", weight: "400", subsets: ["latin"] });
const newsreader = Newsreader({ variable: "--font-newsreader", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "https://www.continuousvibe.com"),
  title: { default: "Continuous Vibe — Psychedelic art by Steve Knopf", template: "%s | Continuous Vibe" },
  description:
    "Neon and blacklight acrylic paintings, art prints and stickers by Steve Knopf. Buy a Daylight print from the Open collection and get the Blacklight print half off.",
  openGraph: { siteName: "Continuous Vibe", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership (HTML tag method). Keep this: Google rechecks it.
  verification: { google: "nit7iydUl4d3xsFuO1lr-NKyaE1YlRbTHHVmyKZU5j8" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bagel.variable} ${newsreader.variable} antialiased`}>
      <body className="flex min-h-screen flex-col text-lg">
        <SiteBackground />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <MailButton />
        {/* Visitor stats in the Vercel dashboard (no cookies); only counts on the deployed site. */}
        <Analytics />
      </body>
    </html>
  );
}
