import { NextResponse } from "next/server";
import { resetDb } from "@/lib/db";

export async function POST() {
  if (process.env.AI4ALL_DEMO === "false") {
    return NextResponse.json({ error: "Demo reset is disabled" }, { status: 403 });
  }
  resetDb();
  return NextResponse.json({ ok: true });
}
