import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { validateEnv } from "@/lib/env";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

if (process.env.NODE_ENV === "development") {
  const { valid, missing } = validateEnv();
  if (!valid) {
    console.warn(`Missing env vars in development: ${missing.join(", ")}`);
  }
}

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    template: "%s | Roam",
    default: "Roam — Find Real Friends, Right Now, Near You",
  },
  description:
    "The app that connects verified real people near you who are free right now. No swiping. No romance. Just real friendships in Kathmandu.",
  openGraph: {
    title: "Roam — Real Friendships Start Here",
    description:
      "Meet verified real people near you who want to hang out right now.",
    url: "https://roam.com.np",
    siteName: "Roam",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Roam — Real Friendships Start Here",
    description:
      "Meet verified real people near you who want to hang out right now.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                const theme = localStorage.getItem('theme');
                if (theme === 'dark' || (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {}
            `,
          }}
        />
      </head>
      <body className={cn(inter.variable, "font-sans antialiased min-h-screen bg-bg-primary")}>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-brand-500 focus:text-white focus:rounded-md"
        >
          Skip to main content
        </a>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
