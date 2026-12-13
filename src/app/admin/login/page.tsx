"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Field, inputCls } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false), [error, setError] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    try {
      const res = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) { setError(res.status === 400 ? "Enter a valid email and password." : data.error ?? "Sign-in failed."); setBusy(false); return; }
      router.replace("/admin"); router.refresh();
    } catch { setError("Couldn't reach the server. Try again."); setBusy(false); }
  }
  return (
    <div className="mx-auto max-w-md px-gutter py-16">
      <h1 className="text-h2 tracking-tight">Staff sign-in</h1>
      <form onSubmit={submit} noValidate className="mt-6">
        <Field label="Email">{(p) => <input {...p} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required className={inputCls} />}</Field>
        <Field label="Password">{(p) => <input {...p} type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required className={inputCls} />}</Field>
        {error && <p role="alert" className="mt-4 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
        <Button type="submit" disabled={busy || !email || !password} className="mt-6 w-full">{busy ? "Signing in…" : "Sign in"}</Button>
      </form>
    </div>
  );
}
