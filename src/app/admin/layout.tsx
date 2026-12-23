import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";

async function AdminContent({
  children,
}: {
  children: React.ReactNode;
}) {
  // Wait for the incoming request before accessing authentication cookies.
  await connection();

  const user = await requireAdmin();

  if (!user) {
    redirect("/login");
  }

  return (
    <AdminShell user={user}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="p-8">Loading...</div>}>
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}