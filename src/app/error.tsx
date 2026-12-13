"use client";
import { buttonClass } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-gutter py-24">
      <h1 className="text-h2 tracking-tight">Something went wrong.</h1>
      <p className="mt-3">Please try again. If it keeps happening, give us a call.</p>
      <button type="button" onClick={reset} className={buttonClass("primary", "mt-6")}>Try again</button>
    </div>
  );
}
