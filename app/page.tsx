"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { Bot, ChefHat, Printer, QrCode, Smartphone, Sparkles, TrendingUp } from "lucide-react";

const D = "font-[family-name:var(--font-display)]";
const card = "rounded-2xl border border-[#1C1C1E]/10 bg-white shadow-[0_1px_2px_rgba(28,28,30,0.05),0_8px_24px_rgba(28,28,30,0.05)]";
const btnDark = "inline-flex items-center gap-2 rounded-full bg-[#1C1C1E] px-6 py-3 text-sm font-semibold text-white hover:bg-black";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-[#1C1C1E]/20 bg-white px-6 py-3 text-sm font-semibold hover:border-[#C5A059]";

const PARTS = [
  { Icon: Smartphone, title: "Guest ordering", text: "Guests scan a table code, browse the menu and order from their phone. GST, service charge and the final bill are calculated for them." },
  { Icon: Bot, title: "AI recommender", text: "Suggests pairings based on the cart and answers questions like a waiter, using simple rules that are easy to explain." },
  { Icon: ChefHat, title: "Kitchen display", text: "Orders move from New to Completed on a live board that refreshes every 2 seconds." },
  { Icon: TrendingUp, title: "Admin and analytics", text: "Payments, ingredient stock, sales forecasts and guest sentiment in one dashboard." },
];

export default function Home() {
  const [table, setTable] = useState(1);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const url = `${origin}/table/${table}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <section className="print:hidden">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#C5A059]/50 bg-white px-4 py-1.5 text-sm font-medium">
          <Sparkles size={14} className="text-[#C5A059]" /> AI-powered smart restaurant system
        </span>
        <h1 className={`${D} mt-6 text-6xl font-semibold leading-tight md:text-8xl`}>QR DINE</h1>
        <p className="mt-4 max-w-2xl text-lg text-[#1C1C1E]/70">
          Ordering, kitchen flow, billing, inventory and sales prediction for a fine-dining room, all behind one QR code on each table.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/table/1" className={btnDark}>Try the customer menu</Link>
          <Link href="/kitchen" className={btnLine}>Kitchen display</Link>
          <Link href="/admin" className={btnLine}>Admin and analytics</Link>
        </div>
      </section>

      <section className="mt-14 print:hidden">
        <h2 className={`${D} text-3xl font-semibold`}>How the system fits together</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PARTS.map(({ Icon, title, text }) => (
            <article key={title} className={`${card} p-5`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C5A059]/15 text-[#C5A059]">
                <Icon size={20} />
              </span>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#1C1C1E]/70">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 grid items-center gap-8 md:grid-cols-2">
        <div className="print:hidden">
          <h2 className={`${D} flex items-center gap-3 text-3xl font-semibold`}>
            <QrCode className="text-[#C5A059]" /> Table QR codes
          </h2>
          <p className="mt-3 text-[#1C1C1E]/70">Choose a table, then print its code and place it on the table.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                onClick={() => setTable(n)}
                aria-pressed={table === n}
                className={`h-12 w-12 rounded-full border text-lg font-semibold transition ${
                  table === n ? "border-[#1C1C1E] bg-[#1C1C1E] text-white" : "border-[#1C1C1E]/20 bg-white hover:border-[#C5A059]"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <button onClick={() => window.print()} className={`${btnDark} mt-6`}>
            <Printer size={16} /> Print Table QR
          </button>
        </div>

        <div className={`${card} mx-auto w-full max-w-sm border-[#C5A059]/60 p-8 text-center`}>
          <p className="text-sm text-[#1C1C1E]/60">Scan to view the menu and order</p>
          <h3 className={`${D} mt-1 text-4xl font-semibold`}>Table {table}</h3>
          <div className="mt-5 flex min-h-[220px] items-center justify-center">
            {origin && <QRCodeSVG value={url} size={220} marginSize={2} fgColor="#1C1C1E" bgColor="#FFFFFF" />}
          </div>
          <p className="mt-4 break-all text-xs text-[#1C1C1E]/50">{url}</p>
          <p className={`${D} mt-4 text-lg text-[#C5A059]`}>QR DINE</p>
        </div>
      </section>
    </main>
  );
}
