import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, readSession } from "@/lib/session";
import { Dashboard } from "@/components/admin/Dashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const s = await readSession((await cookies()).get(SESSION_COOKIE)?.value); // middleware already guards; re-checked here
  if (!s) redirect("/admin/login");
  return <Dashboard role={s.role} />;
}
