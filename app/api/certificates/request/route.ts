import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, updateDb } from "@/lib/db";
import { activeLanguage, addActivity, addNotification, trackFor } from "@/lib/queries";
import { isEligibleForCertificate } from "@/lib/progress";
import { CANONICAL_COURSE_ID, canonicalCourse } from "@/lib/content";
import type { CertificateRequest, Language } from "@/lib/types";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in to request a certificate." }, { status: 401 });
  if (user.role !== "student") return NextResponse.json({ error: "Only students can request certificates." }, { status: 403 });

  const body = (await request.json().catch(() => ({}))) as { language?: Language };
  const db = getDb();
  const language = (["en", "si", "ta"].includes(body.language ?? "")
    ? body.language
    : activeLanguage(db, user.id, user.language)) as Language;

  const track = trackFor(db, user.id, language, CANONICAL_COURSE_ID);
  if (!isEligibleForCertificate(track)) {
    return NextResponse.json(
      { error: "You are not eligible yet. Complete every lesson and pass the assessment in this language track." },
      { status: 400 },
    );
  }

  const existing = db.requests.filter((r) => r.userId === user.id && r.courseId === CANONICAL_COURSE_ID && r.language === language);
  if (existing.some((r) => r.status === "pending")) {
    return NextResponse.json({ error: "You already have a pending request for this language track." }, { status: 409 });
  }
  if (existing.some((r) => r.status === "approved")) {
    return NextResponse.json({ error: "A certificate has already been issued for this language track." }, { status: 409 });
  }

  const newRequest: CertificateRequest = {
    id: crypto.randomUUID(),
    userId: user.id,
    courseId: CANONICAL_COURSE_ID,
    language,
    studentName: user.name,
    courseTitle: canonicalCourse().title,
    progressAtRequest: 100,
    quizScore: track?.bestScore ?? 0,
    requestedAt: new Date().toISOString(),
    status: "pending",
  };

  updateDb((fresh) => {
    fresh.requests.push(newRequest);
    addNotification(
      fresh,
      user.id,
      "Certificate request received",
      `Your ${canonicalCourse().title} certificate request is pending administrator review.`,
      "request",
      "/certificates",
    );
    addActivity(fresh, user.id, user.name, "certificate", "Requested a certificate for AI Fundamentals");
  });

  return NextResponse.json({ request: newRequest }, { status: 201 });
}
