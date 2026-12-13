"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import { localParts } from "@/lib/hours";
import { SEATING_LABEL, RESERVATION_STATUS_LABEL } from "@/lib/labels";
import { ConfirmButton } from "../ui/ConfirmButton";
import { Button } from "../ui/Button";
import { inputCls } from "../ui/Field";
import { fmtTime, statusCls, type AdminReservation, type ResStatus } from "./types";
import { usePoll } from "./usePoll";

export function ReservationsPanel() {
  const [date, setDate] = useState("");
  const [rows, setRows] = useState<AdminReservation[] | null>(null), [error, setError] = useState<string | null>(null), [busy, setBusy] = useState<string | null>(null);
  useEffect(() => setDate(localParts(new Date()).date), []);
  const load = async () => { if (!date) return; try { setRows((await api<{ reservations: AdminReservation[] }>(`/api/admin/reservations?date=${date}`)).reservations); setError(null); } catch (e) { setError((e as Error).message); } };
  usePoll(load, 30_000, [date]);
  async function move(id: string, status: ResStatus) {
    setBusy(id);
    try { await api(`/api/admin/reservations/${id}`, { method: "PATCH", body: { status } }); await load(); } catch (e) { setError((e as Error).message); await load(); } finally { setBusy(null); }
  }
  return (
    <div>
      <div className="flex flex-wrap items-center gap-4 py-4">
        <label className="text-sm font-semibold" htmlFor="res-date">Date</label>
        <input id="res-date" type="date" value={date} onChange={(e) => { setRows(null); setDate(e.target.value); }} className={`${inputCls} w-auto`} />
        <p className="text-sm text-ink/70" role="status">{rows ? `${rows.length} bookings` : "Loading…"}</p>
      </div>
      {error && <p role="alert" className="mb-3 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
      {rows?.length === 0 && <p className="border border-line p-8 text-lg">No reservations on this date.</p>}
      <ul className="divide-y divide-line border border-line bg-surface">
        {rows?.map((r) => (
          <li key={r.id} className="grid gap-3 p-5 md:grid-cols-[8rem_1fr_auto] md:items-center">
            <p className="font-display text-2xl tracking-tight">{fmtTime(r.startsAt)}</p>
            <div className="text-sm">
              <p><span className="font-semibold">{r.name}</span>, party of {r.partySize}, {SEATING_LABEL[r.seating]}</p>
              <p><a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-4">{r.phone}</a>, {r.email}. Ref {r.reference}</p>
              {r.requests && <p className="text-ink/70">Requests: {r.requests}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`border px-2.5 py-0.5 text-xs font-bold ${statusCls(r.status)}`}>{RESERVATION_STATUS_LABEL[r.status]}</span>
              {r.status === "CONFIRMED" && <Button disabled={busy === r.id} onClick={() => move(r.id, "SEATED")}>Seat</Button>}
              {r.status !== "CANCELLED" && <ConfirmButton label="Cancel" confirmLabel="Confirm cancel" disabled={busy === r.id} onConfirm={() => move(r.id, "CANCELLED")} />}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
