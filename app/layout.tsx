import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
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
  title: "Stationary Shop — Inventory & Sales",
  description: "Manage stationery products, categories, purchases, sales and inventory.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-zinc-50 font-sans dark:bg-black">
        <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-8">
          <aside className="shrink-0 lg:sticky lg:top-6 lg:h-fit lg:w-56">
            <Link href="/" className="mb-4 block">
              <span className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Stationary Shop
              </span>
              <span className="block text-xs text-zinc-500 dark:text-zinc-400">
                Products · Purchase · Sell · Inventory
              </span>
            </Link>
            <Suspense fallback={<nav className="flex gap-1"><span className="text-sm text-zinc-500">Loading menu…</span></nav>}>
              <Nav />
            </Suspense>
          </aside>
          <main className="min-w-0 flex-1">
            <Suspense
              fallback={
                <div className="rounded-2xl border border-zinc-200 bg-white p-8 text-center text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                  Loading…
                </div>
              }
            >
              {children}
            </Suspense>
          </main>
        </div>
      </body>
    </html>
  );
}
