import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gaurav Kushwaha — Full-Stack Software Engineer",
  description:
    "Full-stack software engineer with 3 years of experience in React, Next.js, Express and NestJS — real-time systems, generative AI integration with OpenRouter, and RAG.",
  keywords: [
    "full stack engineer",
    "software engineer portfolio",
    "React",
    "Next.js",
    "TypeScript",
    "NestJS",
    "WebSockets",
    "Generative AI",
    "OpenRouter",
    "RAG",
  ],
  authors: [{ name: "Gaurav Kushwaha" }],
  openGraph: {
    title: "Gaurav Kushwaha — Full-Stack Software Engineer",
    description:
      "I build scalable, real-time web products — from database schema to AI-powered features.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#05060a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${display.variable} ${sans.variable} ${mono.variable} grain font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
