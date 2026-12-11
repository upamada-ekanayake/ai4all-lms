import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { recordLogin, setSession } from "@/lib/auth";

export async function POST(request: Request) {
  const { userId } = (await request.json().catch(() => ({}))) as { userId?: string };
  const user = getDb().users.find((u) => u.id === userId);
  if (!user) {
    return NextResponse.json({ error: "Demo account not found. Reset the demo data and try again." }, { status: 404 });
  }
  await setSession(user.id);
  recordLogin(user.id);
  return NextResponse.json({ ok: true, role: user.role });
}
