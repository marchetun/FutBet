import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FutBet",
  description: "LaLiga's bet appliacation",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
         <header className="border-b p-4">
          <nav className="flex gap-6">
            <Link href="/">Inicio</Link>
            <Link href="/matches">Partidos</Link>
            <Link href="/standings">Clasificación</Link>
            <Link href="/teams">Equipos</Link>
          </nav>
        </header>
        {children}</body>
    </html>
  );
}
