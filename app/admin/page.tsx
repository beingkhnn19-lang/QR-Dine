"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Boxes, CheckCircle2, ClipboardList, Database, Printer, Trash2, TrendingUp, X } from "lucide-react";

type Line = { name: string; price: number; qty: number };
type Order = {
  id: string; table: number; items: Line[]; instructions: string; subtotal: number; gst: number; service: number; total: number;
  payment: string; paymentStatus: "Paid" | "Unpaid"; status: string; timestamp: string;
};
type Inv = Record<string, { stock: number; min: number; max: number; unit: string }>;
type Fb = { id: string; table: number; rating: number; comment: string; timestamp: string };
type Tab = "orders" | "stock" | "ai";

const D = "font-[family-name:var(--font-display)]";
const card = "rounded-2xl border border-[#1C1C1E]/10 bg-white shadow-[0_1px_2px_rgba(28,28,30,0.05),0_8px_24px_rgba(28,28,30,0.05)]";
const btnDark = "inline-flex items-center gap-2 rounded-full bg-[#1C1C1E] px-4 py-2 text-sm font-semibold text-white hover:bg-black";
const btnGold = "inline-flex items-center gap-2 rounded-full bg-[#C5A059] px-4 py-2 text-sm font-semibold text-[#1C1C1E] hover:brightness-95";
const btnLine = "inline-flex items-center gap-2 rounded-full border border-[#1C1C1E]/20 bg-white px-4 py-2 text-sm font-semibold hover:border-[#C5A059]";

const SEED: Inv = {
  "Burger Buns": { stock: 40, min: 10, max: 60, unit: "pcs" },
  "Chicken Patties": { stock: 18, min: 10, max: 50, unit: "pcs" },
  "Cheese Slices": { stock: 14, min: 12, max: 60, unit: "slices" },
  "Chicken Karahi Cut": { stock: 15, min: 4, max: 25, unit: "kg" },
  "Naan Dough": { stock: 60, min: 15, max: 80, unit: "balls" },
  "Seekh Kebab Mix": { stock: 12, min: 3, max: 15, unit: "kg" },
  Potatoes: { stock: 20, min: 5, max: 30, unit: "kg" },
  "Basmati Rice": { stock: 25, min: 6, max: 30, unit: "kg" },
  "Milk & Cream": { stock: 30, min: 8, max: 40, unit: "L" },
  "Mint & Lemon": { stock: 10, min: 2, max: 12, unit: "kg" },
};
const DEMO: [string, number][] = [
  ["Zinger Burger", 650], ["Smash Cheese Burger", 780], ["Chicken Karahi (Half)", 1450], ["Chicken Tikka", 780], ["Garlic Naan", 120],
  ["Mint Margarita", 340], ["Sweet Lassi", 290], ["Kheer", 320], ["Crispy Fries", 320], ["Chicken Biryani", 620],
];
const DEMO_HOURS = [13, 13, 14, 19, 20, 20, 20, 21, 21, 21, 22, 12, 19, 20, 14, 21];
const DEMO_FB: [number, string][] = [
  [5, "Karahi was outstanding."], [5, "Fast service and a beautiful menu."], [4, "Great burgers, fries came a little late."], [5, ""], [3, "Good food, a bit noisy."],
  [4, ""], [2, "Waited too long for the bill."], [5, "Best naan in town."], [4, "Lovely desserts."], [1, "Order arrived cold."],
];
const HOURS = [12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23];
const BASE = [4, 6, 5, 3, 2, 3, 5, 8, 9, 7, 4, 2];
const hl = (h: number) => `${h > 12 ? h - 12 : h}${h >= 12 ? "pm" : "am"}`;
const pkr = (n: number) => `Rs ${n.toLocaleString()}`;

function rd<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Admin() {
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [inv, setInv] = useState<Inv>(SEED);
  const [fb, setFb] = useState<Fb[]>([]);
  const [receipt, setReceipt] = useState<Order | null>(null);

  useEffect(() => {
    const pull = () => {
      setOrders(rd<Order[]>("qr_dine_orders", []));
      setInv(rd<Inv>("qr_dine_inventory", SEED));
      setFb(rd<Fb[]>("qr_dine_feedback", []));
    };
    pull();
    const t = setInterval(pull, 2000);
    return () => clearInterval(t);
  }, []);

  const markPaid = (id: string) => {
    const next = rd<Order[]>("qr_dine_orders", []).map((o) => (o.id === id ? { ...o, paymentStatus: "Paid" as const } : o));
    localStorage.setItem("qr_dine_orders", JSON.stringify(next));
    setOrders(next);
    setReceipt((r) => (r && r.id === id ? { ...r, paymentStatus: "Paid" } : r));
  };

  const restock = (name: string) => {
    const cur = rd<Inv>("qr_dine_inventory", SEED);
    if (cur[name]) cur[name].stock = cur[name].max;
    localStorage.setItem("qr_dine_inventory", JSON.stringify(cur));
    setInv(cur);
  };

  const loadDemo = () => {
    const d = new Date();
    const stamp = Date.now().toString(36).slice(-3).toUpperCase();
    const demo: Order[] = DEMO_HOURS.map((h, i) => {
      const items: Line[] = [0, 1, 2].slice(0, 2 + (i % 2)).map((k) => {
        const [name, price] = DEMO[(i * (2 * k + 3) + k) % DEMO.length];
        return { name, price, qty: 1 + ((i + k) % 2) };
      });
      const subtotal = items.reduce((s, l) => s + l.price * l.qty, 0);
      const gst = Math.round(subtotal * 0.16);
      const service = Math.round(subtotal * 0.05);
      return {
        id: `QD-D${stamp}${i}`, table: (i % 6) + 1, items, instructions: "", subtotal, gst, service, total: subtotal + gst + service,
        payment: i % 2 ? "Cash at Counter" : "Online Card / JazzCash (Simulated)", paymentStatus: i % 4 === 1 ? "Unpaid" : "Paid",
        status: "Completed", timestamp: new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, (i * 7) % 60).toISOString(),
      };
    });
    const feedback: Fb[] = DEMO_FB.map(([rating, comment], i) => ({ id: `fb${stamp}${i}`, table: (i % 6) + 1, rating, comment, timestamp: new Date().toISOString() }));
    const allOrders = [...rd<Order[]>("qr_dine_orders", []), ...demo];
    const allFb = [...rd<Fb[]>("qr_dine_feedback", []), ...feedback];
    localStorage.setItem("qr_dine_orders", JSON.stringify(allOrders));
    localStorage.setItem("qr_dine_feedback", JSON.stringify(allFb));
    setOrders(allOrders);
    setFb(allFb);
  };

  const resetAll = () => {
    if (!window.confirm("Clear all orders, feedback and requests, and reset stock?")) return;
    ["qr_dine_orders", "qr_dine_feedback", "qr_dine_requests", "qr_dine_inventory"].forEach((k) => localStorage.removeItem(k));
    setOrders([]);
    setFb([]);
    setInv(SEED);
  };

  // Analytics
  const revenue = orders.reduce((s, o) => s + o.total, 0);
  const sold: Record<string, number> = {};
  orders.forEach((o) => o.items.forEach((i) => (sold[i.name] = (sold[i.name] || 0) + i.qty)));
  const top = Object.entries(sold).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const actual = HOURS.map((h) => orders.filter((o) => new Date(o.timestamp).getHours() === h).length);
  const forecast = HOURS.map((_, i) => Math.round((BASE[i] + actual[i] * 1.5) * 10) / 10);
  const maxBar = Math.max(...forecast, ...actual, 1);
  const peak = HOURS[forecast.indexOf(Math.max(...forecast))];
  const pos = fb.filter((f) => f.rating >= 4).length;
  const neu = fb.filter((f) => f.rating === 3).length;
  const neg = fb.filter((f) => f.rating <= 2).length;
  const avg = fb.length ? (fb.reduce((s, f) => s + f.rating, 0) / fb.length).toFixed(1) : "–";
  const low = Object.values(inv).filter((v) => v.stock <= v.min).length;

  const TABS: { id: Tab; label: string; Icon: typeof Boxes }[] = [
    { id: "orders", label: "Live Orders & Billing", Icon: ClipboardList },
    { id: "stock", label: "Smart Ingredient Management", Icon: Boxes },
    { id: "ai", label: "AI Sales Prediction & Analytics", Icon: TrendingUp },
  ];

  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-8 print:hidden">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={`${D} text-3xl font-semibold`}>Admin Dashboard</h1>
          <div className="flex gap-2">
            <button onClick={loadDemo} className={btnGold}><Database size={16} /> Load demo data</button>
            <button onClick={resetAll} className={btnLine}><Trash2 size={16} /> Reset all</button>
          </div>
        </header>

        <div className="mt-6 flex gap-2 overflow-x-auto">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setTab(id)} aria-pressed={tab === id} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium ${tab === id ? "border-[#1C1C1E] bg-[#1C1C1E] text-white" : "border-[#1C1C1E]/15 bg-white hover:border-[#C5A059]"}`}>
              <Icon size={16} className={tab === id ? "text-[#C5A059]" : ""} /> {label}
              {id === "stock" && low > 0 && <span className="rounded-full bg-red-600 px-2 text-xs text-white">{low}</span>}
            </button>
          ))}
        </div>

        {tab === "orders" && (
          <section className="mt-6 space-y-4">
            {!orders.length && <p className={`${card} p-6 text-[#1C1C1E]/60`}>No orders yet. Place one from the customer menu, or choose Load demo data.</p>}
            {[...orders].reverse().map((o) => (
              <article key={o.id} className={`${card} p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <b className={`${D} text-xl`}>Table {o.table}</b>
                    <span className="text-sm text-[#1C1C1E]/50">{o.id} · {new Date(o.timestamp).toLocaleString()}</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="rounded-full border border-[#1C1C1E]/15 px-3 py-0.5 text-xs font-medium">{o.status}</span>
                    <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${o.paymentStatus === "Paid" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{o.paymentStatus}</span>
                  </div>
                </div>
                <p className="mt-3 text-sm">{o.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}</p>
                {o.instructions && <p className="mt-1 text-sm text-[#1C1C1E]/60">Note: {o.instructions}</p>}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-[#1C1C1E]/70">{o.payment} · <b className="text-[#1C1C1E]">{pkr(o.total)}</b> incl. GST and service</p>
                  <div className="flex gap-2">
                    {o.paymentStatus === "Unpaid" && <button onClick={() => markPaid(o.id)} className={btnGold}><CheckCircle2 size={16} /> Mark as Paid</button>}
                    <button onClick={() => setReceipt(o)} className={btnLine}><Printer size={16} /> Receipt</button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}

        {tab === "stock" && (
          <section className="mt-6">
            <p className="text-sm text-[#1C1C1E]/70">Stock drops automatically every time a customer places an order. {low ? `${low} item(s) need restocking.` : "All items are above their minimum level."}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(inv).map(([name, v]) => {
                const isLow = v.stock <= v.min;
                return (
                  <article key={name} className={`${card} p-5 ${isLow ? "border-red-300" : ""}`}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold">{name}</h3>
                      {isLow && <span className="flex shrink-0 items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white"><AlertTriangle size={12} /> Low Stock Warning</span>}
                    </div>
                    <p className="mt-2 text-2xl font-semibold">{v.stock} <span className="text-sm font-normal text-[#1C1C1E]/60">{v.unit}</span></p>
                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#1C1C1E]/10">
                      <div className={`h-full rounded-full ${isLow ? "bg-red-600" : "bg-[#C5A059]"}`} style={{ width: `${Math.min(100, (v.stock / v.max) * 100)}%` }} />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-[#1C1C1E]/60">
                      <span>Minimum {v.min} {v.unit}</span>
                      <button onClick={() => restock(name)} className="rounded-full border border-[#1C1C1E]/20 px-3 py-1 font-semibold text-[#1C1C1E] hover:border-[#C5A059]">Restock to {v.max}</button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === "ai" && (
          <section className="mt-6 space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[["Orders", String(orders.length)], ["Revenue", pkr(revenue)], ["Average bill", pkr(orders.length ? Math.round(revenue / orders.length) : 0)], ["Guest rating", `${avg} / 5`]].map(([k, v]) => (
                <div key={k} className={`${card} p-5`}>
                  <p className="text-sm text-[#1C1C1E]/60">{k}</p>
                  <p className={`${D} mt-1 text-2xl font-semibold`}>{v}</p>
                </div>
              ))}
            </div>

            <div className={`${card} p-6`}>
              <h2 className={`${D} text-xl font-semibold`}>Top-selling dishes</h2>
              {!top.length && <p className="mt-3 text-sm text-[#1C1C1E]/60">No sales yet. Load demo data to preview this chart.</p>}
              <div className="mt-4 space-y-3">
                {top.map(([name, qty]) => (
                  <div key={name} className="flex items-center gap-3 text-sm">
                    <span className="w-44 shrink-0 truncate">{name}</span>
                    <div className="h-5 flex-1 overflow-hidden rounded-full bg-[#1C1C1E]/5">
                      <div className="h-full rounded-full bg-[#C5A059]" style={{ width: `${(qty / top[0][1]) * 100}%` }} />
                    </div>
                    <b className="w-8 text-right">{qty}</b>
                  </div>
                ))}
              </div>
              {top[0] && <p className="mt-4 rounded-xl bg-[#FAF8F5] p-3 text-sm">Prediction: expect about {Math.ceil(top[0][1] * 1.15)} portions of {top[0][0]} next service. Prepare ingredients for it first.</p>}
            </div>

            <div className={`${card} p-6`}>
              <h2 className={`${D} text-xl font-semibold`}>Peak hour demand forecast</h2>
              <div className="mt-4 flex h-44 items-end gap-2">
                {HOURS.map((h, i) => (
                  <div key={h} className="flex flex-1 flex-col items-center gap-1">
                    <div className="flex h-36 w-full items-end justify-center gap-0.5">
                      <div title={`Forecast ${forecast[i]}`} className="w-1/2 rounded-t bg-[#C5A059]" style={{ height: `${(forecast[i] / maxBar) * 100}%` }} />
                      <div title={`Actual ${actual[i]}`} className="w-1/2 rounded-t bg-[#1C1C1E]" style={{ height: `${(actual[i] / maxBar) * 100}%` }} />
                    </div>
                    <span className="text-xs text-[#1C1C1E]/60">{hl(h)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-4 text-xs">
                <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-[#C5A059]" /> Forecast</span>
                <span className="flex items-center gap-1"><i className="h-3 w-3 rounded bg-[#1C1C1E]" /> Actual orders</span>
              </div>
              <p className="mt-4 rounded-xl bg-[#FAF8F5] p-3 text-sm">Expect the busiest hour around {hl(peak)}. Start prep for {top[0]?.[0] ?? "your popular dishes"} by {hl(peak - 1)} and schedule extra staff. The forecast blends a typical dinner-rush curve with your own order history.</p>
            </div>

            <div className={`${card} p-6`}>
              <h2 className={`${D} text-xl font-semibold`}>Customer feedback sentiment</h2>
              {!fb.length && <p className="mt-3 text-sm text-[#1C1C1E]/60">No feedback yet. Guests are asked to rate after placing an order.</p>}
              <div className="mt-4 space-y-3">
                {([["Positive (4 to 5 stars)", pos, "bg-emerald-600"], ["Neutral (3 stars)", neu, "bg-[#C5A059]"], ["Negative (1 to 2 stars)", neg, "bg-red-600"]] as [string, number, string][]).map(([label, n, color]) => (
                  <div key={label} className="flex items-center gap-3 text-sm">
                    <span className="w-44 shrink-0">{label}</span>
                    <div className="h-5 flex-1 overflow-hidden rounded-full bg-[#1C1C1E]/5">
                      <div className={`h-full rounded-full ${color}`} style={{ width: `${fb.length ? (n / fb.length) * 100 : 0}%` }} />
                    </div>
                    <b className="w-12 text-right">{fb.length ? Math.round((n / fb.length) * 100) : 0}%</b>
                  </div>
                ))}
              </div>
              <ul className="mt-4 space-y-2 text-sm">
                {fb.filter((f) => f.comment).slice(-3).reverse().map((f) => (
                  <li key={f.id} className="rounded-xl bg-[#FAF8F5] p-3">{"★".repeat(f.rating)} Table {f.table}: {f.comment}</li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>

      {receipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto bg-black/40 p-4 print:static print:block print:bg-white print:p-0">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl print:max-w-none print:shadow-none">
            <div className="flex justify-end print:hidden">
              <button aria-label="Close receipt" onClick={() => setReceipt(null)}><X /></button>
            </div>
            <h2 className={`${D} text-center text-2xl font-semibold`}>QR DINE</h2>
            <p className="text-center text-sm text-[#1C1C1E]/60">Receipt {receipt.id}</p>
            <p className="mt-1 text-center text-sm text-[#1C1C1E]/60">Table {receipt.table} · {new Date(receipt.timestamp).toLocaleString()}</p>
            <ul className="mt-4 space-y-1 border-y border-dashed border-[#1C1C1E]/30 py-3 text-sm">
              {receipt.items.map((i, k) => (
                <li key={k} className="flex justify-between"><span>{i.qty} × {i.name}</span><span>{pkr(i.price * i.qty)}</span></li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{pkr(receipt.subtotal)}</dd></div>
              <div className="flex justify-between"><dt>GST (16%)</dt><dd>{pkr(receipt.gst)}</dd></div>
              <div className="flex justify-between"><dt>Service charge (5%)</dt><dd>{pkr(receipt.service)}</dd></div>
              <div className="flex justify-between border-t border-[#1C1C1E]/20 pt-2 text-lg font-bold"><dt>Total</dt><dd>{pkr(receipt.total)}</dd></div>
            </dl>
            <p className="mt-3 text-center text-sm">{receipt.payment} · <b>{receipt.paymentStatus}</b></p>
            <p className="mt-2 text-center text-xs text-[#1C1C1E]/50">Thank you for dining with us.</p>
            <button onClick={() => window.print()} className={`${btnDark} mt-5 w-full justify-center print:hidden`}><Printer size={16} /> Print receipt</button>
          </div>
        </div>
      )}
    </>
  );
}
