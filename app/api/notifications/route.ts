import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, updateDb } from "@/lib/db";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const items = getDb().notifications.filter((n) => n.userId === user.id);
  return NextResponse.json({ items, unread: items.filter((n) => !n.read).length });
}

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  updateDb((db) => {
    db.notifications.forEach((n) => {
      if (n.userId === user.id) n.read = true;
    });
  });
  return NextResponse.json({ ok: true });
}
