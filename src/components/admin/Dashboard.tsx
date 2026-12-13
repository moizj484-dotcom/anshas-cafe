"use client";
import { useState } from "react";
import { Button } from "../ui/Button";
import { OrdersPanel } from "./OrdersPanel";
import { ReservationsPanel } from "./ReservationsPanel";
import { MenuPanel } from "./MenuPanel";

const TABS = [["orders", "Orders"], ["reservations", "Reservations"], ["menu", "Menu"]] as const;
type Tab = (typeof TABS)[number][0];

export function Dashboard({ role }: { role: "ADMIN" | "MANAGER" }) {
  const [tab, setTab] = useState<Tab>("orders");
  async function logout() { await fetch("/api/admin/logout", { method: "POST" }); window.location.assign("/admin/login"); }
  return (
    <div className="mx-auto max-w-[90rem] px-gutter pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-6">
        <h1 className="text-h2 tracking-tight">Cafe dashboard</h1>
        <div className="flex items-center gap-3"><span className="text-sm text-ink/70">Signed in as {role.toLowerCase()}</span><Button variant="ghost" onClick={logout}>Sign out</Button></div>
      </div>
      <div role="tablist" aria-label="Dashboard sections" className="flex gap-2 border-b border-line py-3">
        {TABS.map(([id, label]) => (
          <button key={id} role="tab" id={`tab-${id}`} aria-selected={tab === id} aria-controls={`panel-${id}`} tabIndex={tab === id ? 0 : -1} onClick={() => setTab(id)}
            onKeyDown={(e) => { const i = TABS.findIndex(([t]) => t === tab); if (e.key === "ArrowRight") setTab(TABS[(i + 1) % TABS.length][0]); if (e.key === "ArrowLeft") setTab(TABS[(i + TABS.length - 1) % TABS.length][0]); }}
            className={`min-h-11 rounded-pill border px-5 text-sm font-semibold ${tab === id ? "border-ink bg-ink text-canvas" : "border-ink/60 hover:border-ink"}`}>{label}</button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "orders" && <OrdersPanel />}{tab === "reservations" && <ReservationsPanel />}{tab === "menu" && <MenuPanel canDelete={role === "ADMIN"} />}
      </div>
    </div>
  );
}
