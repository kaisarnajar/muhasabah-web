import type { Metadata, Viewport } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { ToastProvider } from "@/context/ToastContext";
import { ServiceWorkerRegister } from "@/features/pwa/components/ServiceWorkerRegister";
import { InstallPromptBanner } from "@/features/pwa/components/InstallPromptBanner";

export const metadata: Metadata = {
  title: "Muhasabah",
  description: "Personal Accountability Tracker",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Muhasabah",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0a4936" },
    { media: "(prefers-color-scheme: dark)", color: "#073d2d" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fontVariables}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Gulzar&family=Noto+Nastaliq+Urdu:wght@400;500;600;700&family=Amiri+Quran&family=Amiri:ital,wght@0,400;0,700;1,400;1,700&family=Scheherazade+New:wght@400;600;700&display=swap" rel="stylesheet" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
      </head>
      <body suppressHydrationWarning>
        <ToastProvider>
          {children}
          <ServiceWorkerRegister />
          <InstallPromptBanner />
        </ToastProvider>
      </body>
    </html>
  );
}

