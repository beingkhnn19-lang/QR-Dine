"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { Banknote, Beef, Bell, Bot, Cookie, CreditCard, Drumstick, Flame, GlassWater, Minus, Plus, Search, Send, ShoppingBag, Sparkles, Star, X } from "lucide-react";

type Cat = "Burgers" | "Desi & BBQ" | "Drinks" | "Desserts";
type Dish = { id: string; name: string; desc: string; price: number; cat: Cat; spicy?: boolean; sweet?: boolean; pair?: string[]; uses: Record<string, number> };
type Msg = { from: "user" | "bot"; text: string; dishes?: Dish[] };
type Line = { id: string; name: string; price: number; qty: number };
type Inv = Record<string, { stock: number; min: number; max: number; unit: string }>;
type Order = {
  id: string; table: number; items: Line[]; instructions: string; subtotal: number; gst: number; service: number; total: number;
  payment: string; paymentStatus: "Paid" | "Unpaid"; status: "New"; timestamp: string;
};

const D = "font-[family-name:var(--font-display)]";
const card = "rounded-2xl border border-[#1C1C1E]/10 bg-white shadow-[0_1px_2px_rgba(28,28,30,0.05),0_8px_24px_rgba(28,28,30,0.05)]";
const btnGold = "rounded-full bg-[#C5A059] px-4 py-2 text-sm font-semibold text-[#1C1C1E] transition hover:brightness-95 disabled:opacity-40";
const btnDark = "rounded-full bg-[#1C1C1E] px-5 py-3 text-sm font-semibold text-white hover:bg-black disabled:opacity-40";
const btnLine = "rounded-full border border-[#1C1C1E]/20 bg-white px-4 py-2 text-sm font-semibold hover:border-[#C5A059]";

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

const MENU: Dish[] = [
  { id: "b1", name: "Zinger Burger", desc: "Crisp spiced chicken, cheese, house sauce", price: 650, cat: "Burgers", spicy: true, pair: ["f1", "k1"], uses: { "Burger Buns": 1, "Chicken Patties": 1, "Cheese Slices": 1 } },
  { id: "b2", name: "Smash Cheese Burger", desc: "Double patty, melted cheese, brioche bun", price: 780, cat: "Burgers", pair: ["f1", "k1"], uses: { "Burger Buns": 1, "Chicken Patties": 2, "Cheese Slices": 2 } },
  { id: "b3", name: "Chapli Kebab Burger", desc: "Peshawari chapli patty, mint chutney", price: 590, cat: "Burgers", spicy: true, pair: ["f1", "k1"], uses: { "Burger Buns": 1, "Seekh Kebab Mix": 0.15 } },
  { id: "f1", name: "Crispy Fries", desc: "Golden fries with masala salt", price: 320, cat: "Burgers", uses: { Potatoes: 0.25 } },
  { id: "d1", name: "Chicken Karahi (Half)", desc: "Wok-cooked with tomato, ginger and green chilli", price: 1450, cat: "Desi & BBQ", spicy: true, pair: ["n1", "r1"], uses: { "Chicken Karahi Cut": 0.5 } },
  { id: "d2", name: "Chicken Tikka", desc: "Charcoal grilled, marinated overnight", price: 780, cat: "Desi & BBQ", spicy: true, pair: ["n1", "r1"], uses: { "Chicken Karahi Cut": 0.3 } },
  { id: "d3", name: "Seekh Kebab Platter", desc: "Four juicy beef seekh kebabs with chutney", price: 850, cat: "Desi & BBQ", pair: ["n1", "r1"], uses: { "Seekh Kebab Mix": 0.3 } },
  { id: "d4", name: "Chicken Biryani", desc: "Aromatic basmati, slow-cooked chicken", price: 620, cat: "Desi & BBQ", spicy: true, pair: ["r1", "k2"], uses: { "Basmati Rice": 0.3, "Chicken Karahi Cut": 0.15 } },
  { id: "n1", name: "Garlic Naan", desc: "Tandoor-baked, brushed with garlic butter", price: 120, cat: "Desi & BBQ", uses: { "Naan Dough": 1 } },
  { id: "r1", name: "Raita", desc: "Chilled yogurt with cucumber and mint", price: 150, cat: "Desi & BBQ", uses: { "Milk & Cream": 0.15 } },
  { id: "k1", name: "Mint Margarita", desc: "Fresh mint, lemon, soda", price: 340, cat: "Drinks", uses: { "Mint & Lemon": 0.1 } },
  { id: "k2", name: "Sweet Lassi", desc: "Thick churned yogurt drink", price: 290, cat: "Drinks", sweet: true, uses: { "Milk & Cream": 0.25 } },
  { id: "k3", name: "Soft Drink", desc: "Chilled can", price: 150, cat: "Drinks", uses: {} },
  { id: "k4", name: "Karak Chai", desc: "Strong tea simmered with cardamom", price: 180, cat: "Drinks", uses: { "Milk & Cream": 0.1 } },
  { id: "s1", name: "Gulab Jamun", desc: "Two warm syrup-soaked dumplings", price: 260, cat: "Desserts", sweet: true, uses: { "Milk & Cream": 0.1 } },
  { id: "s2", name: "Kheer", desc: "Slow-cooked rice pudding with pistachio", price: 320, cat: "Desserts", sweet: true, uses: { "Milk & Cream": 0.2, "Basmati Rice": 0.05 } },
  { id: "s3", name: "Gajar Halwa", desc: "Carrot halwa with khoya and almonds", price: 380, cat: "Desserts", sweet: true, uses: { "Milk & Cream": 0.15 } },
];
const TABS: ("All" | Cat)[] = ["All", "Burgers", "Desi & BBQ", "Drinks", "Desserts"];
const ICON = { Burgers: Beef, "Desi & BBQ": Drumstick, Drinks: GlassWater, Desserts: Cookie };
const pick = (...ids: string[]) => MENU.filter((m) => ids.includes(m.id));
const pkr = (n: number) => `Rs ${n.toLocaleString()}`;

function rd<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function answer(input: string): Msg {
  const q = input.toLowerCase();
  if (q.includes("spicy")) return { from: "bot", text: "If you like heat, these are our spiciest dishes:", dishes: pick("b1", "d1", "d2") };
  if (q.includes("cheap") || q.includes("budget"))
    return { from: "bot", text: "Light on the bill, all under Rs 330:", dishes: MENU.filter((m) => m.price <= 330).sort((a, b) => a.price - b.price).slice(0, 4) };
  if (q.includes("combo")) {
    const ds = pick("b1", "f1", "k1");
    return { from: "bot", text: `Our burger combo: Zinger Burger, Crispy Fries and Mint Margarita for ${pkr(ds.reduce((s, d) => s + d.price, 0))}.`, dishes: ds };
  }
  if (q.includes("sweet") || q.includes("dessert")) return { from: "bot", text: "Something sweet to finish the evening:", dishes: MENU.filter((m) => m.sweet) };
  if (q.includes("bbq") || q.includes("grill")) return { from: "bot", text: "From the charcoal grill:", dishes: pick("d2", "d3", "n1") };
  return { from: "bot", text: 'Try asking for "spicy", "budget", "combo", "sweet" or "bbq".' };
}

function Qty({ n, onMinus, onPlus }: { n: number; onMinus: () => void; onPlus: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <button aria-label="Remove one" onClick={onMinus} className="rounded-full border border-[#1C1C1E]/20 p-1.5 hover:border-[#C5A059]"><Minus size={14} /></button>
      <b className="w-5 text-center text-sm">{n}</b>
      <button aria-label="Add one" onClick={onPlus} className="rounded-full bg-[#1C1C1E] p-1.5 text-white"><Plus size={14} /></button>
    </div>
  );
}

export default function TablePage() {
  const params = useParams<{ id: string }>();
  const table = Number(params.id);

  const [cat, setCat] = useState<"All" | Cat>("All");
  const [q, setQ] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [notes, setNotes] = useState("");
  const [pay, setPay] = useState<"cash" | "online">("cash");
  const [toast, setToast] = useState("");
  const [reqOpen, setReqOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "Welcome to QR DINE. Tell me what you feel like: spicy, budget, sweet or a combo." }]);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing, chat]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const lines: Line[] = MENU.filter((m) => cart[m.id]).map((m) => ({ id: m.id, name: m.name, price: m.price, qty: cart[m.id] }));
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const gst = Math.round(subtotal * 0.16);
  const service = Math.round(subtotal * 0.05);
  const grand = subtotal + gst + service;

  const suggestions = useMemo(() => {
    const out: { dish: Dish; why: string }[] = [];
    for (const d of MENU) {
      if (!cart[d.id]) continue;
      for (const p of d.pair ?? []) {
        const dish = MENU.find((m) => m.id === p);
        if (dish && !cart[p] && !out.some((o) => o.dish.id === p)) out.push({ dish, why: d.name });
      }
    }
    return out.slice(0, 3);
  }, [cart]);

  const change = (id: string, delta: number) =>
    setCart((c) => {
      const next = { ...c, [id]: (c[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });

  const send = (text: string) => {
    if (!text.trim() || typing) return;
    setMsgs((m) => [...m, { from: "user", text }]);
    setInput("");
    setTyping(true);
    timer.current = setTimeout(() => {
      setMsgs((m) => [...m, answer(text)]);
      setTyping(false);
    }, 1000);
  };

  const request = (type: "Waiter" | "Bill") => {
    try {
      const list = rd<unknown[]>("qr_dine_requests", []);
      list.push({ id: `${Date.now()}`, table, type, timestamp: new Date().toISOString(), done: false });
      localStorage.setItem("qr_dine_requests", JSON.stringify(list));
      setToast(type === "Waiter" ? "A waiter is on the way to your table." : "Your bill is being prepared.");
    } catch {
      setToast("Could not send the request. Please try again.");
    }
    setReqOpen(false);
  };

  const place = () => {
    if (!lines.length) return;
    const order: Order = {
      id: `QD-${Math.random().toString(36).slice(2, 6).toUpperCase()}${Date.now().toString(36).slice(-2).toUpperCase()}`,
      table, items: lines, instructions: notes.trim(), subtotal, gst, service, total: grand,
      payment: pay === "cash" ? "Cash at Counter" : "Online Card / JazzCash (Simulated)",
      paymentStatus: pay === "cash" ? "Unpaid" : "Paid",
      status: "New", timestamp: new Date().toISOString(),
    };
    try {
      const orders = rd<Order[]>("qr_dine_orders", []);
      orders.push(order);
      localStorage.setItem("qr_dine_orders", JSON.stringify(orders));
      const inv = rd<Inv>("qr_dine_inventory", SEED);
      for (const l of lines) {
        const dish = MENU.find((m) => m.id === l.id);
        for (const [ing, per] of Object.entries(dish?.uses ?? {})) {
          if (inv[ing]) inv[ing].stock = Math.max(0, Math.round((inv[ing].stock - per * l.qty) * 100) / 100);
        }
      }
      localStorage.setItem("qr_dine_inventory", JSON.stringify(inv));
    } catch {
      setToast("Could not save your order. Please try again.");
      return;
    }
    setPlaced(order);
    setCart({});
    setNotes("");
    setRating(0);
    setComment("");
  };

  const closeFeedback = (submit: boolean) => {
    if (submit && placed) {
      try {
        const list = rd<unknown[]>("qr_dine_feedback", []);
        list.push({ id: `${Date.now()}`, table, orderId: placed.id, rating, comment: comment.trim(), timestamp: new Date().toISOString() });
        localStorage.setItem("qr_dine_feedback", JSON.stringify(list));
      } catch {}
    }
    setToast(`Order ${placed?.id} is with the kitchen. Thank you${submit ? " for your feedback" : ""}!`);
    setPlaced(null);
  };

  if (!Number.isInteger(table) || table < 1 || table > 6)
    return <p className="p-16 text-center font-semibold">Table not found. Please scan a QR code for tables 1 to 6.</p>;

  const shown = MENU.filter(
    (d) => (cat === "All" || d.cat === cat) && `${d.name} ${d.desc}`.toLowerCase().includes(q.toLowerCase().trim())
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 pb-28">
      <header className={`${card} p-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-[#1C1C1E]/60">Welcome to QR DINE</p>
            <h1 className={`${D} text-3xl font-semibold`}>Table {table}</h1>
          </div>
          <div className="relative">
            <button onClick={() => setReqOpen((v) => !v)} className={`${btnLine} flex items-center gap-2`}>
              <Bell size={16} className="text-[#C5A059]" /> Request Waiter / Bill
            </button>
            {reqOpen && (
              <div className={`${card} absolute right-0 z-20 mt-2 w-48 p-2`}>
                <button onClick={() => request("Waiter")} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#FAF8F5]">Call a waiter</button>
                <button onClick={() => request("Bill")} className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-[#FAF8F5]">Bring the bill</button>
              </div>
            )}
          </div>
        </div>
        <div className="relative mt-4">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1C1C1E]/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search dishes" className="w-full rounded-full border border-[#1C1C1E]/15 bg-[#FAF8F5] py-3 pl-11 pr-4 outline-none focus:border-[#C5A059]" />
        </div>
        <div className="mt-4 flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t} onClick={() => setCat(t)} aria-pressed={cat === t} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${cat === t ? "border-[#1C1C1E] bg-[#1C1C1E] text-white" : "border-[#1C1C1E]/15 bg-white hover:border-[#C5A059]"}`}>
              {t}
            </button>
          ))}
        </div>
      </header>

      {toast && (
        <p role="status" className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-[#C5A059]/50 bg-[#C5A059]/10 p-3 text-sm font-medium">
          {toast}
          <button aria-label="Dismiss" onClick={() => setToast("")}><X size={16} /></button>
        </p>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_390px]">
        <section className="grid content-start gap-4 sm:grid-cols-2">
          {!shown.length && <p className="text-[#1C1C1E]/60">No dishes match your search. Try another word or category.</p>}
          {shown.map((d) => {
            const Icon = ICON[d.cat];
            return (
              <article key={d.id} className={`${card} flex flex-col p-5`}>
                <div className="flex gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#C5A059]/15 text-[#C5A059]"><Icon size={26} /></span>
                  <div>
                    <h3 className={`${D} text-lg font-semibold leading-snug`}>{d.name}</h3>
                    <p className="mt-1 text-sm text-[#1C1C1E]/60">{d.desc}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  {d.spicy && <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700"><Flame size={12} /> Spicy</span>}
                  {d.sweet && <span className="rounded-full bg-[#C5A059]/15 px-2 py-0.5 text-xs font-medium">Sweet</span>}
                </div>
                <div className="mt-auto flex items-center justify-between pt-4">
                  <b className="text-lg">{pkr(d.price)}</b>
                  {cart[d.id] ? <Qty n={cart[d.id]} onMinus={() => change(d.id, -1)} onPlus={() => change(d.id, 1)} /> : <button onClick={() => change(d.id, 1)} className={btnGold}>Add to Cart</button>}
                </div>
              </article>
            );
          })}
        </section>

        <aside id="order" className={`${card} h-fit p-5 lg:sticky lg:top-20`}>
          <h2 className={`${D} text-2xl font-semibold`}>Your order</h2>
          {!lines.length && <p className="mt-3 text-sm text-[#1C1C1E]/60">Your cart is empty. Add a dish to see pairing ideas and your bill.</p>}
          <ul className="mt-3 space-y-3">
            {lines.map((l) => (
              <li key={l.id} className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{l.name}</p>
                  <p className="text-xs text-[#1C1C1E]/60">{pkr(l.price * l.qty)}</p>
                </div>
                <Qty n={l.qty} onMinus={() => change(l.id, -1)} onPlus={() => change(l.id, 1)} />
              </li>
            ))}
          </ul>

          {suggestions.length > 0 && (
            <div className="mt-4 rounded-xl border border-[#C5A059]/40 bg-[#C5A059]/10 p-3">
              <p className="flex items-center gap-2 text-sm font-semibold"><Sparkles size={14} className="text-[#C5A059]" /> AI pairing suggestions</p>
              {suggestions.map(({ dish, why }) => (
                <div key={dish.id} className="mt-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{dish.name} · {pkr(dish.price)}</p>
                    <p className="text-xs text-[#1C1C1E]/60">Pairs well with {why}</p>
                  </div>
                  <button onClick={() => change(dish.id, 1)} className={btnGold}>Add</button>
                </div>
              ))}
            </div>
          )}

          {lines.length > 0 && (
            <>
              <label className="mt-4 block text-sm font-medium" htmlFor="notes">Special instructions</label>
              <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Less spicy, no onions, allergies…" className="mt-1 w-full rounded-xl border border-[#1C1C1E]/15 bg-[#FAF8F5] p-3 text-sm outline-none focus:border-[#C5A059]" />

              <dl className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between"><dt>Subtotal</dt><dd>{pkr(subtotal)}</dd></div>
                <div className="flex justify-between"><dt>GST (16%)</dt><dd>{pkr(gst)}</dd></div>
                <div className="flex justify-between"><dt>Service charge (5%)</dt><dd>{pkr(service)}</dd></div>
                <div className="flex justify-between border-t border-[#1C1C1E]/10 pt-2 text-lg font-bold"><dt>Grand total</dt><dd>{pkr(grand)}</dd></div>
              </dl>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button onClick={() => setPay("cash")} aria-pressed={pay === "cash"} className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium ${pay === "cash" ? "border-[#C5A059] bg-[#C5A059]/10" : "border-[#1C1C1E]/15"}`}><Banknote size={20} /> Cash at Counter</button>
                <button onClick={() => setPay("online")} aria-pressed={pay === "online"} className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium ${pay === "online" ? "border-[#C5A059] bg-[#C5A059]/10" : "border-[#1C1C1E]/15"}`}><CreditCard size={20} /> Card / JazzCash</button>
              </div>
              {pay === "online" && <p className="mt-2 text-xs text-[#1C1C1E]/60">Simulated payment for the demo. No real money is charged.</p>}
              <button onClick={place} className={`${btnDark} mt-4 w-full`}>Place Order · {pkr(grand)}</button>
            </>
          )}
        </aside>
      </div>

      <div className="fixed bottom-4 right-4 z-30 flex gap-2">
        <a href="#order" className="flex items-center gap-2 rounded-full bg-[#1C1C1E] px-4 py-3 text-sm font-semibold text-white shadow-lg lg:hidden">
          <ShoppingBag size={16} /> {count}
        </a>
        <button onClick={() => setChat(true)} className="flex items-center gap-2 rounded-full bg-[#C5A059] px-5 py-3 text-sm font-semibold text-[#1C1C1E] shadow-lg">
          <Bot size={18} /> Ask AI Waiter
        </button>
      </div>

      {chat && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="flex h-[80vh] w-full max-w-md flex-col rounded-t-3xl bg-white sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-[#1C1C1E]/10 p-4">
              <h2 className={`${D} flex items-center gap-2 text-lg font-semibold`}><Bot className="text-[#C5A059]" /> AI Waiter</h2>
              <button aria-label="Close chat" onClick={() => setChat(false)}><X /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {msgs.map((m, i) => (
                <div key={i} className={m.from === "user" ? "text-right" : ""}>
                  <p className={`inline-block max-w-[85%] rounded-2xl px-4 py-2 text-left text-sm ${m.from === "user" ? "bg-[#1C1C1E] text-white" : "bg-[#FAF8F5]"}`}>{m.text}</p>
                  {m.dishes?.map((d) => (
                    <div key={d.id} className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#1C1C1E]/10 p-3 text-left">
                      <span className="text-sm font-medium">{d.name} · {pkr(d.price)}</span>
                      <button onClick={() => change(d.id, 1)} className={`${btnGold} whitespace-nowrap`}>Add to Cart{cart[d.id] ? ` (${cart[d.id]})` : ""}</button>
                    </div>
                  ))}
                </div>
              ))}
              {typing && <p className="inline-block animate-pulse rounded-2xl bg-[#FAF8F5] px-4 py-2 text-sm text-[#1C1C1E]/60">The waiter is typing…</p>}
              <div ref={endRef} />
            </div>
            <div className="flex gap-2 overflow-x-auto px-4">
              {["Spicy", "Budget", "Combo", "Sweet"].map((s) => (
                <button key={s} onClick={() => send(s)} className={`${btnLine} shrink-0 py-1`}>{s}</button>
              ))}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 p-4">
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask for spicy, budget, combo…" className="flex-1 rounded-full border border-[#1C1C1E]/15 px-4 py-2 outline-none focus:border-[#C5A059]" />
              <button aria-label="Send" className="rounded-full bg-[#1C1C1E] p-3 text-white"><Send size={16} /></button>
            </form>
          </div>
        </div>
      )}

      {placed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className={`${card} w-full max-w-sm p-6 text-center`}>
            <h2 className={`${D} text-2xl font-semibold`}>Order placed</h2>
            <p className="mt-1 text-sm text-[#1C1C1E]/70">
              {placed.id} · {pkr(placed.total)} · {placed.paymentStatus === "Paid" ? "Paid online" : "Pay at the counter"}
            </p>
            <p className="mt-5 font-medium">How was your experience?</p>
            <div className="mt-2 flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>
                  <Star size={32} className={n <= rating ? "fill-[#C5A059] text-[#C5A059]" : "text-[#1C1C1E]/25"} />
                </button>
              ))}
            </div>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Tell us more (optional)" className="mt-4 w-full rounded-xl border border-[#1C1C1E]/15 bg-[#FAF8F5] p-3 text-sm outline-none focus:border-[#C5A059]" />
            <div className="mt-4 flex gap-2">
              <button onClick={() => closeFeedback(false)} className={`${btnLine} flex-1`}>Skip</button>
              <button disabled={!rating} onClick={() => closeFeedback(true)} className={`${btnDark} flex-1 py-2`}>Send feedback</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
