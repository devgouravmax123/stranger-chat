import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { initializeColorTheme } from "@/lib/color-theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  title: "Chirp - Instant Stranger Chat",
  description: "Connect anonymously and chat with strangers worldwide on Chirp.",
  icons: {
    icon: "/chirp-logo.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: initializeColorTheme }} />
      </head>
      <body className="h-full h-[100dvh] max-h-[100dvh] w-full flex flex-col overflow-hidden">{children}</body>
    </html>
  );
}
