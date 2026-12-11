import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { ensureTrack } from "@/lib/queries";
import { CANONICAL_COURSE_ID } from "@/lib/content";
import type { Language } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { language } = (await request.json().catch(() => ({}))) as { language?: Language };
  if (!language || !["en", "si", "ta"].includes(language)) {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }
  updateDb((db) => {
    const fresh = db.users.find((u) => u.id === user.id);
    if (fresh) fresh.language = language;
    const track = ensureTrack(db, user.id, language, CANONICAL_COURSE_ID);
    track.lastActiveAt = new Date().toISOString();
  });
  return NextResponse.json({ ok: true, language });
}
