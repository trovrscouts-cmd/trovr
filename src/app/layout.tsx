import type { Metadata } from "next";
import { Bebas_Neue, Plus_Jakarta_Sans, DM_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const dmMono = DM_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Trovr — Find Your Game. Get Found.",
  description:
    "India's cricket talent discovery platform. AI-verified stats, collectible player cards, and direct connections between players, scouts, coaches, and academies.",
  keywords: [
    "cricket talent",
    "cricket scout",
    "cricket academy India",
    "cricket player profile",
    "Indian cricket",
    "cricket stats",
    "trovr",
  ],
  openGraph: {
    title: "Trovr — Find Your Game. Get Found.",
    description: "India's cricket talent discovery platform.",
    url: "https://www.trovr.in",
    siteName: "Trovr",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trovr — Find Your Game. Get Found.",
    description: "India's cricket talent discovery platform.",
  },
  metadataBase: new URL("https://www.trovr.in"),
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${plusJakarta.variable} ${dmMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="font-body antialiased min-h-screen">
        <SessionProvider session={session}>
          {children}
        </SessionProvider>
      </body>
    </html>
  );
}