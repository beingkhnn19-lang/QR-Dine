"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCircle2, ChefHat, Clock, StickyNote } from "lucide-react";

type Status = "New" | "Accepted" | "Preparing" | "Ready" | "Completed";
type Order = {
  id: string; table: number; items: { name: string; qty: number }[]; instructions: string; status: Status; timestamp: string;
};
type Req = { id: string; table: number; type: "Waiter" | "Bill"; timestamp: string; done: boolean };

const FLOW: Status[] = ["New", "Accepted", "Preparing", "Ready", "Completed"];
const D = "font-[family-name:var(--font-display)]";
const card = "rounded-2xl border border-[#1C1C1E]/10 bg-white shadow-[0_1px_2px_rgba(28,28,30,0.05),0_8px_24px_rgba(28,28,30,0.05)]";

function rd<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function Kitchen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [reqs, setReqs] = useState<Req[]>([]);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const pull = () => {
      setOrders(rd<Order[]>("qr_dine_orders", []));
      setReqs(rd<Req[]>("qr_dine_requests", []));
      setNow(Date.now());
    };
    pull();
    const t = setInterval(pull, 2000);
    return () => clearInterval(t);
  }, []);

  // Always re-read before writing so orders placed in another tab are never lost
  const advance = (id: string) => {
    const next = rd<Order[]>("qr_dine_orders", []).map((o) => {
      const i = FLOW.indexOf(o.status);
      return o.id === id && i < FLOW.length - 1 ? { ...o, status: FLOW[i + 1] } : o;
    });
    localStorage.setItem("qr_dine_orders", JSON.stringify(next));
    setOrders(next);
  };

  const finish = (id: string) => {
    const next = rd<Req[]>("qr_dine_requests", []).map((r) => (r.id === id ? { ...r, done: true } : r));
    localStorage.setItem("qr_dine_requests", JSON.stringify(next));
    setReqs(next);
  };

  const mins = (ts: string) => (now ? Math.max(0, Math.floor((now - new Date(ts).getTime()) / 60000)) : 0);
  const open = reqs.filter((r) => !r.done);
  const completed = orders.filter((o) => o.status === "Completed").slice(-8).reverse();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={`${D} flex items-center gap-3 text-3xl font-semibold`}><ChefHat className="text-[#C5A059]" /> Kitchen Display</h1>
        <span className="flex items-center gap-2 rounded-full border border-[#C5A059]/50 bg-white px-4 py-1.5 text-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" /> Live, refreshes every 2 seconds
        </span>
      </header>

      {open.length > 0 && (
        <section className="mt-6 flex flex-wrap gap-3">
          {open.map((r) => (
            <div key={r.id} className="flex items-center gap-3 rounded-xl border border-[#C5A059] bg-[#C5A059]/10 px-4 py-2">
              <Bell size={16} className="text-[#C5A059]" />
              <span className="text-sm font-medium">Table {r.table} needs {r.type === "Waiter" ? "a waiter" : "the bill"}</span>
              <button onClick={() => finish(r.id)} className="rounded-full bg-[#1C1C1E] px-3 py-1 text-xs font-semibold text-white">Done</button>
            </div>
          ))}
        </section>
      )}

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {FLOW.slice(0, 4).map((status, col) => {
          const list = orders.filter((o) => o.status === status);
          return (
            <section key={status} className="rounded-2xl bg-[#1C1C1E]/5 p-3">
              <h2 className="mb-3 flex items-center justify-between px-1 font-semibold">
                {status}
                <span className="rounded-full bg-[#1C1C1E] px-2.5 py-0.5 text-xs text-white">{list.length}</span>
              </h2>
              {!list.length && <p className="px-1 text-sm text-[#1C1C1E]/50">No orders here.</p>}
              <div className="space-y-3">
                {list.map((o) => (
                  <article key={o.id} className={`${card} p-4 ${status === "New" ? "border-[#C5A059] ring-1 ring-[#C5A059]/50" : ""}`}>
                    <div className="flex items-center justify-between">
                      <b className={`${D} text-xl`}>Table {o.table}</b>
                      <span className="flex items-center gap-1 text-xs text-[#1C1C1E]/60"><Clock size={12} /> {mins(o.timestamp)} min</span>
                    </div>
                    <p className="text-xs text-[#1C1C1E]/50">{o.id}</p>
                    <ul className="my-3 space-y-1 text-sm">
                      {o.items.map((i, k) => (
                        <li key={k}><b>{i.qty} ×</b> {i.name}</li>
                      ))}
                    </ul>
                    {o.instructions && (
                      <p className="mb-3 flex gap-2 rounded-lg bg-[#C5A059]/15 p-2 text-sm">
                        <StickyNote size={16} className="mt-0.5 shrink-0 text-[#C5A059]" /> {o.instructions}
                      </p>
                    )}
                    <button onClick={() => advance(o.id)} className="w-full rounded-full bg-[#1C1C1E] py-2 text-sm font-semibold text-white hover:bg-black">
                      Move to {FLOW[col + 1]}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="mt-8">
        <h2 className={`${D} flex items-center gap-2 text-xl font-semibold`}>
          <CheckCircle2 className="text-emerald-600" /> Completed ({orders.filter((o) => o.status === "Completed").length})
        </h2>
        {!completed.length && <p className="mt-2 text-sm text-[#1C1C1E]/50">Completed orders will appear here.</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          {completed.map((o) => (
            <span key={o.id} className="rounded-full border border-[#1C1C1E]/10 bg-white px-3 py-1 text-sm">
              Table {o.table} · {o.id}
            </span>
          ))}
        </div>
      </section>
    </main>
  );
}
