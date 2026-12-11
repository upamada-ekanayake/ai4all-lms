import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { ALL_LESSONS } from "@/lib/content";
import { activeLanguage, addActivity, addNotification, ensureTrack } from "@/lib/queries";
import type { Certificate, CertificateRequest, QuizAttempt } from "@/lib/types";

function certificateId(existing: string[]) {
  for (let i = 0; i < 50; i += 1) {
    const id = `AI4ALL-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!existing.includes(id)) return id;
  }
  return `AI4ALL-${new Date().getFullYear()}-${Date.now().toString().slice(-5)}`;
}

function iso(daysAgo: number, hour = 11) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

/**
 * Presentation-only shortcuts. These write synthetic events to the local demo
 * store so a presenter can jump to a scenario. They are not production controls.
 */
export async function POST(request: Request) {
  if (process.env.AI4ALL_DEMO === "false") {
    return NextResponse.json({ error: "Presentation tools are disabled." }, { status: 403 });
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  if (user.role !== "student") {
    return NextResponse.json({ error: "Open a student account to run a learning scenario." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as { scenario?: string };
  const scenario = body.scenario ?? "";
  if (!["in-progress", "eligible", "pending", "approved", "reset-progress"].includes(scenario)) {
    return NextResponse.json({ error: "Unknown scenario." }, { status: 400 });
  }

  const result = updateDb((db) => {
    const language = activeLanguage(db, user.id, user.language);
    const track = ensureTrack(db, user.id, language);
    const now = new Date().toISOString();

    if (scenario === "reset-progress") {
      track.lessons = {};
      track.quizPassed = false;
      track.bestScore = null;
      track.lastActiveAt = now;
      db.requests = db.requests.filter((r) => !(r.userId === user.id && r.status === "pending"));
      return { scenario, language, progress: 0 };
    }

    if (scenario === "in-progress") {
      ALL_LESSONS.slice(0, 3).forEach((lesson, index) => {
        track.lessons[lesson.id] = { watched: 100, completed: true, completedAt: iso(6 - index) };
      });
      const next = ALL_LESSONS[3];
      if (next) track.lessons[next.id] = { watched: 42, completed: false };
      track.quizPassed = false;
      track.bestScore = null;
      track.lastActiveAt = now;
      return { scenario, language, progress: Math.round((3 / ALL_LESSONS.length) * 80) };
    }

    // The remaining scenarios complete the track and pass the assessment.
    ALL_LESSONS.forEach((lesson, index) => {
      track.lessons[lesson.id] = { watched: 100, completed: true, completedAt: iso(index + 2) };
    });
    track.quizPassed = true;
    track.bestScore = Math.max(track.bestScore ?? 0, 80);
    track.lastActiveAt = now;

    const submitted = db.attempts.some((a) => a.userId === user.id && a.courseId === track.courseId && a.submittedAt);
    if (!submitted) {
      const attempt: QuizAttempt = {
        id: crypto.randomUUID(),
        userId: user.id,
        courseId: track.courseId,
        language,
        answers: {},
        score: track.bestScore ?? 80,
        passed: true,
        startedAt: iso(1),
        submittedAt: iso(1),
        active: false,
        warnings: 0,
        aiBlockedAttempts: 0,
      };
      db.attempts.push(attempt);
    }

    if (scenario === "eligible") {
      return { scenario, language, progress: 100 };
    }

    let req = db.requests.find((r) => r.userId === user.id && r.courseId === track.courseId && r.language === language);

    if (scenario === "pending") {
      if (!req) {
        req = {
          id: `req-demo-${Date.now()}`,
          userId: user.id,
          courseId: track.courseId,
          language,
          studentName: user.name,
          courseTitle: "AI Fundamentals",
          progressAtRequest: 100,
          quizScore: track.bestScore ?? 80,
          requestedAt: now,
          status: "pending",
        };
        db.requests.push(req);
        addNotification(db, user.id, "Certificate request received", "An administrator will review your request.", "request", "/certificates");
      } else if (req.status === "rejected") {
        req.status = "pending";
        req.requestedAt = now;
        req.rejectionReason = undefined;
      }
      return { scenario, language, progress: 100, requestStatus: req.status };
    }

    // approved
    if (!req) {
      req = {
        id: `req-demo-${Date.now()}`,
        userId: user.id,
        courseId: track.courseId,
        language,
        studentName: user.name,
        courseTitle: "AI Fundamentals",
        progressAtRequest: 100,
        quizScore: track.bestScore ?? 80,
        requestedAt: now,
        status: "pending",
      };
      db.requests.push(req);
    }
    if (req.status !== "approved" || !req.certificateId) {
      const id = certificateId(db.certificates.map((c) => c.id));
      const cert: Certificate = {
        id,
        requestId: req.id,
        userId: user.id,
        studentName: user.name,
        courseTitle: req.courseTitle,
        language,
        completionDate: iso(2),
        issuedAt: now,
        quizScore: req.quizScore,
      };
      db.certificates.push(cert);
      req.status = "approved";
      req.decidedAt = now;
      req.decidedBy = "Rohan Wickramasinghe";
      req.certificateId = id;
      addNotification(db, user.id, "Your certificate is ready", `Certificate ${id} is approved. Download the PDF from My Certificates.`, "approved", "/certificates");
      addActivity(db, user.id, "Presentation tools", "certificate", `Issued demonstration certificate ${id} for ${user.name}`);
    }
    return { scenario, language, progress: 100, certificateId: req.certificateId };
  });

  return NextResponse.json({ ok: true, ...result });
}
