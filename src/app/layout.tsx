import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Street Audit AI — Conversational Street Condition Assessment",
  description:
    "An AI-powered conversational tool that interviews citizens about street conditions, identifying issues like potholes, stray dogs, flooding, and more through natural dialogue.",
  keywords: [
    "street audit",
    "AI chatbot",
    "urban assessment",
    "street conditions",
    "civic technology",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased">
        <div className="gradient-bg" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
