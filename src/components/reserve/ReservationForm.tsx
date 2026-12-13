"use client";
import { useEffect, useState, type FormEvent } from "react";
import { Field, inputCls } from "../ui/Field";
import { Pills } from "../ui/Pills";
import { Stepper } from "../ui/Stepper";
import { Button, buttonClass } from "../ui/Button";
import { CAPACITY, CAFE } from "@/lib/config";
import { formatMinute, localParts } from "@/lib/hours";
import { reservationCreate } from "@/lib/schemas";
import { SEATING_LABEL, type SeatingKey } from "@/lib/labels";

type Slot = { time: string; available: boolean; remaining: number };
type Receipt = { reference: string; startsAt: string; partySize: number; seating: SeatingKey };
type Errors = Record<string, string[] | undefined>;
const label = (t: string) => { const [h, m] = t.split(":").map(Number); return formatMinute(h * 60 + m); };
const seatingKeys = Object.keys(SEATING_LABEL) as SeatingKey[];

export function ReservationForm() {
  const [date, setDate] = useState(""), [minDate, setMin] = useState(""), [maxDate, setMax] = useState("");
  const [party, setParty] = useState(2), [seating, setSeating] = useState<SeatingKey>("INDOOR_WINDOW"), [time, setTime] = useState("");
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [phone, setPhone] = useState(""), [requests, setRequests] = useState("");
  const [slots, setSlots] = useState<Slot[]>([]), [slotState, setSlotState] = useState<"loading" | "ready" | "error">("loading"), [refresh, setRefresh] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
  const [error, setError] = useState<string | null>(null), [fields, setFields] = useState<Errors>({}), [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => { // client-only: "today" depends on the cafe's clock, not the server render
    const now = new Date(), today = localParts(now).date;
    setMin(today); setDate(today); setMax(localParts(new Date(now.getTime() + 60 * 86_400_000)).date);
  }, []);

  useEffect(() => {
    if (!date) return;
    const ac = new AbortController();
    setSlotState("loading"); setTime("");
    fetch(`/api/reservations/availability?${new URLSearchParams({ date, partySize: String(party), seating })}`, { signal: ac.signal })
      .then(async (r) => { if (!r.ok) throw new Error(); setSlots((await r.json()).slots); setSlotState("ready"); })
      .catch((e) => { if (e.name !== "AbortError") setSlotState("error"); });
    return () => ac.abort();
  }, [date, party, seating, refresh]);

  async function submit(e: FormEvent) {
    e.preventDefault(); setError(null);
    const parsed = reservationCreate.safeParse({ date, time, partySize: party, seating, name, email, phone, requests: requests || undefined });
    if (!parsed.success) { setFields(parsed.error.flatten().fieldErrors); return; }
    setFields({}); setStatus("submitting");
    try {
      const res = await fetch("/api/reservations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setFields(data.fields);
        setError(res.status === 429 ? "Too many booking attempts. Please wait a few minutes." : data.error ?? "Something went wrong. Please try again.");
        if (res.status === 409) setRefresh((n) => n + 1); // slot was taken: reload availability
        setStatus("idle"); return;
      }
      setReceipt(data.reservation); setStatus("done");
    } catch { setError("Couldn't reach the server. Check your connection and try again."); setStatus("idle"); }
  }

  if (status === "done" && receipt) {
    return (
      <div className="border border-ink p-6" role="status">
        <p className="text-sm font-semibold">Table booked. Your reference</p>
        <p className="mt-1 font-display text-5xl tracking-tight" aria-label={`Reference ${receipt.reference.split("").join(" ")}`}>{receipt.reference}</p>
        <p className="mt-4">{SEATING_LABEL[receipt.seating]} for {receipt.partySize}, {new Date(receipt.startsAt).toLocaleString("en-GB", { timeZone: CAFE.timezone, weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit", hour12: true })}.</p>
        <p className="mt-2 text-sm">Save this reference. We don&rsquo;t send email confirmations yet, so to change or cancel, call us and quote it.</p>
        <button type="button" onClick={() => { setStatus("idle"); setReceipt(null); setTime(""); setRefresh((n) => n + 1); }} className={buttonClass("ghost", "mt-6")}>Make another booking</button>
      </div>
    );
  }

  const anyFree = slots.some((s) => s.available);
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Date" error={fields.date?.[0]}>{(p) => <input {...p} type="date" value={date} min={minDate} max={maxDate} onChange={(e) => setDate(e.target.value)} className={inputCls} />}</Field>
      <div className="mt-5 flex items-center justify-between gap-4">
        <div><p className="text-sm font-semibold">Party size</p><p className="text-sm text-ink/70">Up to {CAPACITY[seating].maxParty} in this area</p></div>
        <Stepper label="party size" value={party} min={1} max={CAPACITY[seating].maxParty} onChange={setParty} />
      </div>
      <Pills legend="Seating" name="seating" value={seating} onChange={(s) => { setSeating(s); setParty((p) => Math.min(p, CAPACITY[s].maxParty)); }}
        options={seatingKeys.map((k) => ({ value: k, label: SEATING_LABEL[k] }))} />

      <fieldset className="mt-5" aria-busy={slotState === "loading"}>
        <legend className="mb-2 text-sm font-semibold">Time</legend>
        {slotState === "error" ? (
          <p role="alert" className="text-sm font-medium text-accent-strong">Couldn&rsquo;t load times. <button type="button" onClick={() => setRefresh((n) => n + 1)} className="min-h-11 font-semibold underline underline-offset-4">Try again</button></p>
        ) : slotState === "loading" ? (
          <p className="text-sm text-ink/70" role="status">Checking availability…</p>
        ) : !anyFree ? (
          <p role="status" className="border border-line bg-surface p-3 text-sm">Nothing is free on this date for {party} {party === 1 ? "guest" : "guests"} in this area. Try another date or seating area.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <label key={s.time} className="cursor-pointer">
                <input type="radio" name="time" value={s.time} checked={time === s.time} disabled={!s.available} onChange={() => setTime(s.time)} className="peer sr-only" />
                <span className="inline-flex min-h-11 items-center rounded-pill border border-ink/60 px-4 text-sm tabular-nums transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-not-allowed peer-disabled:line-through peer-disabled:opacity-40">{label(s.time)}</span>
              </label>
            ))}
          </div>
        )}
        {fields.time?.[0] && <p className="mt-2 text-sm font-medium text-accent-strong">{fields.time[0]}</p>}
      </fieldset>

      <Field label="Name" error={fields.name?.[0]}>{(p) => <input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} />}</Field>
      <Field label="Email" error={fields.email?.[0]}>{(p) => <input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputCls} />}</Field>
      <Field label="Phone" error={fields.phone?.[0]}>{(p) => <input {...p} type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputCls} />}</Field>
      <Field label="Special requests (optional)" error={fields.requests?.[0]}>{(p) => <textarea {...p} value={requests} onChange={(e) => setRequests(e.target.value)} maxLength={300} rows={2} className={`${inputCls} h-auto py-2`} />}</Field>

      {error && <p role="alert" className="mt-4 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
      {fields.partySize?.[0] && <p role="alert" className="mt-2 text-sm font-medium text-accent-strong">{fields.partySize[0]}</p>}
      <Button type="submit" disabled={status === "submitting" || slotState !== "ready"} className="mt-6 w-full sm:w-auto">{status === "submitting" ? "Booking…" : "Book table"}</Button>
    </form>
  );
}
