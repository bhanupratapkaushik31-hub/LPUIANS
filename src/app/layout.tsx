import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import BugFeedbackDock from "@/components/BugFeedbackDock";
import AppBackground from "@/components/AppBackground";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LPUIANS — Master Your Semester",
  description: "Organized subjects, unit topics, notes, MCQs, PYQs, and study progress tracking all in one premium learning platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#030712] text-slate-100 relative">
        <AppBackground />
        <div className="relative z-10 flex-1 flex flex-col">
          {children}
        </div>
        <BugFeedbackDock />
      </body>
    </html>
  );
}
