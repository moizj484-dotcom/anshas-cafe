import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { trackOrder } from "@/server/orders";
import { rateLimit } from "@/lib/rate-limit";
import { formatPKR } from "@/lib/money";
import { CAFE } from "@/lib/config";
import { AutoRefresh } from "@/components/AutoRefresh";

export const metadata: Metadata = { title: "Track your order", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
const STEPS = [["PENDING", "Received"], ["PREPARING", "Preparing"], ["READY", "Ready for pickup"], ["COLLECTED", "Collected"]] as const;

export default async function TrackPage({ params }: { params: Promise<{ trackingId: string }> }) {
  const { trackingId } = await params;
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`track-page:${ip}`, 30, 60_000).ok) notFound(); // same guard as the API: IDs can't be brute-forced
  const order = await trackOrder(trackingId.toUpperCase()).catch(() => null);
  if (!order) notFound();
  const at = STEPS.findIndex(([s]) => s === order.status);

  return (
    <div className="mx-auto max-w-3xl px-gutter py-12">
      <AutoRefresh />
      <p className="text-sm font-semibold">Order</p>
      <h1 className="font-display text-5xl tracking-tight">{order.trackingId}</h1>
      <p className="mt-3">Pickup {order.pickupAt.toLocaleString("en-GB", { timeZone: CAFE.timezone, weekday: "short", hour: "numeric", minute: "2-digit", hour12: true })}</p>
      {order.status === "CANCELLED" ? (
        <p role="status" className="mt-8 border border-accent-strong p-4 font-semibold text-accent-strong">This order was cancelled. Please contact the cafe if this is unexpected.</p>
      ) : (
        <ol className="mt-8 grid border border-line sm:grid-cols-4" aria-label="Order progress">
          {STEPS.map(([s, label], n) => (
            <li key={s} aria-current={n === at ? "step" : undefined} className={`border-b border-line p-4 sm:border-b-0 sm:border-r last:border-r-0 ${n <= at ? "bg-accent-strong text-white" : "bg-surface"}`}>
              <span className="text-sm">Step {n + 1}</span><span className="block font-display text-2xl tracking-tight">{label}</span>
            </li>
          ))}
        </ol>
      )}
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.items.map((i, n) => <li key={n} className="flex justify-between py-3"><span>{i.nameSnapshot}</span><span>× {i.quantity}</span></li>)}
      </ul>
      <p className="mt-4 flex justify-between text-lg font-semibold"><span>Total, pay at pickup</span><span>{formatPKR(order.totalCents)}</span></p>
    </div>
  );
}
