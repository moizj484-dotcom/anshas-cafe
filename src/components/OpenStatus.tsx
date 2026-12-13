"use client";
import { useEffect, useState } from "react";
import { CAFE } from "@/lib/config";
import { formatMinute, isOpenAt } from "@/lib/hours";

export function OpenStatus() {
  const [open, setOpen] = useState<boolean | null>(null); // null until mounted: avoids server/client clock mismatch
  useEffect(() => {
    const tick = () => setOpen(isOpenAt(new Date()));
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  const label = open === null ? "Checking hours" : open ? `Open now, until ${formatMinute(CAFE.closeMinute)}` : `Closed, opens at ${formatMinute(CAFE.openMinute)}`;
  return (
    <p role="status" className={`inline-flex items-center gap-2 border px-3 py-1.5 text-sm font-semibold ${open ? "border-sage text-sage" : "border-ink/50 text-ink"}`}>
      <span aria-hidden className={`h-2 w-2 rounded-full ${open ? "bg-sage" : "bg-accent-strong"}`} />{label}
    </p>
  );
}
