import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";

import "../globals.css";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { AuthProvider } from "@/context/AuthContext";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "WEDDINGBEATS | Wedding Music Library",
  description:
    "Discover the perfect music for traditional weddings, cinematic films, wedding reels, and pre-wedding videos.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} flex min-h-screen flex-col bg-[#101010] text-[#f5f2ed] antialiased`}
      >
        <AuthProvider>
          <Header />

          <main className="flex-1">
            <Suspense fallback={null}>
              {children}
            </Suspense>
          </main>

          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}