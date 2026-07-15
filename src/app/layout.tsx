import type { Metadata } from "next";
import "./globals.css";
import BugFeedbackDock from "@/components/BugFeedbackDock";
import AppBackground from "@/components/AppBackground";
import { ThemeProvider } from "@/context/ThemeContext";

export const metadata: Metadata = {
  title: "LPUIANS — Master Your Semester",
  description: "Organized subjects, unit topics, notes, MCQs, PYQs, and study progress tracking all in one premium learning platform.",
};

// Inline script to set data-theme before first paint, preventing flash
const themeScript = `
(function() {
  try {
    var stored = localStorage.getItem('lpuians-theme');
    if (stored === 'dark' || stored === 'light') {
      document.documentElement.setAttribute('data-theme', stored);
    } else {
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
    }
  } catch(e) {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Anti-flash theme injection — must run before React hydration */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col relative antialiased">
        <ThemeProvider>
          <AppBackground />
          <div className="relative z-10 flex-1 flex flex-col">
            {children}
          </div>
          <BugFeedbackDock />
        </ThemeProvider>
      </body>
    </html>
  );
}
