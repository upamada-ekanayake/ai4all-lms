import { AppShell } from "@/components/app-shell";
import { requireUser } from "@/lib/server";
import { getDb } from "@/lib/db";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(["student"]);
  const notifications = getDb()
    .notifications.filter((n) => n.userId === user.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <AppShell user={{ id: user.id, name: user.name, email: user.email, role: user.role, title: user.title }} notifications={notifications}>
      {children}
    </AppShell>
  );
}
