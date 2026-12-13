import type { Metadata } from "next";
import { ReservationForm } from "@/components/reserve/ReservationForm";
import { SectionHead } from "@/components/SectionHead";

export const metadata: Metadata = { title: "Reserve a table", description: "Book a table at Ansha's Cafe: indoor window, courtyard patio or quiet work bar." };

export default function ReservePage() {
  return (
    <div className="mx-auto max-w-[90rem] px-gutter">
      <SectionHead index="03" label="Reserve" title="Book a table." />
      <div className="max-w-2xl pb-20"><ReservationForm /></div>
    </div>
  );
}
