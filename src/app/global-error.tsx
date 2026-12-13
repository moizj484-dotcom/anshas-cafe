"use client";
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en"><body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem 1.5rem", background: "#FAF7F2", color: "#181512" }}>
      <h1>Something went wrong.</h1><p>Please reload the page.</p>
      <button type="button" onClick={reset} style={{ minHeight: 44, padding: "0 24px" }}>Try again</button>
    </body></html>
  );
}
