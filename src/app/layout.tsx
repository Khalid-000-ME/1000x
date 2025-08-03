import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: "Web3 Chat",
  description: "A modern chat application with Web3 integration",
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.variable} font-sans bg-gray-50 text-gray-900 h-full`}>
        <div className="min-h-full flex flex-col">
          <main className="flex-1 pb-20">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
