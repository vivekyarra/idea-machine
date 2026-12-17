import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MoonDeck — The Studio Idea Machine | The Moon Devs",
  description:
    "MoonDeck turns a raw song or short film premise into a ready-to-publish YouTube launch kit: scored titles, live mobile/desktop truncation previews, chapters, SEO tags, AI thumbnail prompts and a pinned comment.",
  applicationName: "MoonDeck",
  authors: [{ name: "The Moon Devs" }],
  keywords: [
    "MoonDeck",
    "YouTube launch kit",
    "AI film studio",
    "AI music studio",
    "YouTube title generator",
    "thumbnail prompt generator",
    "The Moon Devs",
  ],
  openGraph: {
    title: "MoonDeck — The Studio Idea Machine",
    description:
      "An AI-powered YouTube packaging & launch engine built for The Moon Devs: scored titles, live truncation previews, chapters, SEO tags and thumbnail prompts in seconds.",
    type: "website",
    siteName: "MoonDeck",
  },
  twitter: {
    card: "summary_large_image",
    title: "MoonDeck — The Studio Idea Machine",
    description:
      "Turn a raw song or film premise into a full YouTube launch kit in seconds. Built for The Moon Devs.",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090B",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} dark`}>
      <body className="min-h-screen bg-[#09090B] font-sans text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
