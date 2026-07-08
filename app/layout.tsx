import type { Metadata } from "next";
import { Cinzel, EB_Garamond } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const garamond = EB_Garamond({
  variable: "--font-body",
  subsets: ["latin"],
});

const title = "Hogwarts Quiz — Test Your Wizarding Knowledge";
const description =
  "A magical trivia quiz on Harry Potter spells, characters, and houses. Pick a category, beat the clock, and earn your wizarding rank.";

export const metadata: Metadata = {
  metadataBase: new URL("https://hpquiz.100dayaichallenge.com"),
  title,
  description,
  openGraph: {
    title,
    description,
    url: "/",
    type: "website",
    images: [{ url: "/hero.png", width: 1536, height: 1024, alt: "Hogwarts Quiz" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/hero.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cinzel.variable} ${garamond.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
