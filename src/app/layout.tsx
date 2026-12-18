import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "WEDDINGBEATS",
  description: "Indian Wedding Music Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        {children}
        <Toaster
            position="top-right"
            richColors
            closeButton
            duration={3000}
        />
      </body>
    </html>
  );
}
