import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Playfair_Display } from "next/font/google";
import { ChefHat, QrCode, TrendingUp, UtensilsCrossed } from "lucide-react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });
const display = Playfair_Display({ subsets: ["latin"], variable: "--font-display" });

export const metadata: Metadata = {
  title: "QR DINE — AI-Powered Smart Restaurant Ordering & Management System",
  description: "Scan, order, cook and analyse. A smart restaurant system with an AI waiter.",
};

const LINKS = [
  { href: "/", label: "Home & QR Codes", Icon: QrCode },
  { href: "/table/1", label: "Customer Menu", Icon: UtensilsCrossed },
  { href: "/kitchen", label: "Kitchen Display", Icon: ChefHat },
  { href: "/admin", label: "Admin & AI Analytics", Icon: TrendingUp },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body className={`${inter.className} min-h-screen bg-[#FAF8F5] text-[#1C1C1E] antialiased`}>
        <nav className="sticky top-0 z-40 border-b border-[#C5A059]/40 bg-white/90 backdrop-blur print:hidden">
          <div className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1C1C1E] text-[#C5A059]">
                <QrCode size={18} />
              </span>
              <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-wide">QR DINE</span>
            </Link>
            <div className="flex gap-1 overflow-x-auto">
              {LINKS.map(({ href, label, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#1C1C1E]/80 transition hover:bg-[#C5A059]/15 hover:text-[#1C1C1E]"
                >
                  <Icon size={16} className="text-[#C5A059]" /> {label}
                </Link>
              ))}
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
