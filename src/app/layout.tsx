import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });
const heading = Space_Grotesk({ subsets: ["latin"], variable: "--font-heading" });

export const metadata: Metadata = {
  title: "AI Whack - Fewest Words. Greatest Response.",
  description:
    "The opposite of prompt engineering. Find the fewest words that produce the most comprehensive AI response. Community-driven challenge inspired by GoogleWhack.",
  openGraph: {
    title: "AI Whack",
    description: "Fewest words. Greatest response. The anti-prompt-engineering challenge.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          "min-h-screen bg-[#0A0A0F] font-sans antialiased",
          inter.variable,
          mono.variable,
          heading.variable
        )}
      >
        <Providers>
          <Navbar />
          <main className="pt-16">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
