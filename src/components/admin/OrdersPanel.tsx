"use client";
import { useState } from "react";
import { api } from "@/lib/client-api";
import { formatPKR } from "@/lib/money";
import { ORDER_STATUS_LABEL, MILK_LABEL } from "@/lib/labels";
import { ConfirmButton } from "../ui/ConfirmButton";
import { Button } from "../ui/Button";
import { fmtTime, statusCls, type AdminOrder, type OrderStatus } from "./types";
import { usePoll } from "./usePoll";

const ADVANCE: Partial<Record<OrderStatus, [OrderStatus, string]>> = { PENDING: ["PREPARING", "Start preparing"], PREPARING: ["READY", "Mark ready"], READY: ["COLLECTED", "Mark collected"] };

export function OrdersPanel() {
  const [orders, setOrders] = useState<AdminOrder[] | null>(null), [all, setAll] = useState(false);
  const [error, setError] = useState<string | null>(null), [busy, setBusy] = useState<string | null>(null);
  const load = async () => { try { setOrders((await api<{ orders: AdminOrder[] }>(`/api/admin/orders${all ? "?all=1" : ""}`)).orders); setError(null); } catch (e) { setError((e as Error).message); } };
  usePoll(load, 15_000, [all]);
  async function move(id: string, status: OrderStatus) {
    setBusy(id);
    try { await api(`/api/admin/orders/${id}`, { method: "PATCH", body: { status } }); await load(); } catch (e) { setError((e as Error).message); await load(); } finally { setBusy(null); }
  }
  return (
    <div>
      <div className="flex items-center justify-between py-4">
        <p className="text-sm text-ink/70" role="status">{orders ? `${orders.length} ${all ? "recent" : "active"} orders. Refreshes every 15 seconds.` : "Loading orders…"}</p>
        <Button variant="ghost" onClick={() => setAll((v) => !v)} aria-pressed={all}>{all ? "Show active only" : "Include finished"}</Button>
      </div>
      {error && <p role="alert" className="mb-3 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
      {orders?.length === 0 && <p className="border border-line p-8 text-lg">No active orders right now.</p>}
      <ul className="grid gap-px border border-line bg-line lg:grid-cols-2">
        {orders?.map((o) => (
          <li key={o.id} className="bg-surface p-5">
            <div className="flex items-start justify-between gap-3">
              <div><p className="font-display text-2xl tracking-tight">{o.trackingId}</p><p className="text-sm">Pickup {fmtTime(o.pickupAt, true)}</p></div>
              <span className={`border px-2.5 py-0.5 text-xs font-bold ${statusCls(o.status)}`}>{ORDER_STATUS_LABEL[o.status]}</span>
            </div>
            <p className="mt-3 text-sm">{o.customerName}, <a href={`tel:${o.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">{o.phone}</a></p>
            <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
              {o.items.map((i) => (
                <li key={i.id} className="py-2"><span className="font-semibold">{i.quantity} × {i.nameSnapshot}</span>
                  {i.options && <span className="block text-ink/70">{MILK_LABEL[i.options.milk]} milk, {i.options.sweetness.toLowerCase()} sweetness{i.options.extraShots > 0 && `, +${i.options.extraShots} shot`}{i.options.warmUp && ", warm"}</span>}</li>
              ))}
            </ul>
            {o.notes && <p className="mt-2 text-sm"><span className="font-semibold">Notes:</span> {o.notes}</p>}
            <p className="mt-3 font-semibold">{formatPKR(o.totalCents)} <span className="font-normal text-ink/70">to collect</span></p>
            {ADVANCE[o.status] && (
              <div className="mt-4 flex flex-wrap gap-2">
                <Button disabled={busy === o.id} onClick={() => move(o.id, ADVANCE[o.status]![0])}>{ADVANCE[o.status]![1]}</Button>
                {o.status !== "READY" && <ConfirmButton label="Cancel order" confirmLabel="Confirm cancel" disabled={busy === o.id} onConfirm={() => move(o.id, "CANCELLED")} />}
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
