import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, updateDb } from "@/lib/db";
import { addActivity, addNotification, trackFor } from "@/lib/queries";
import { languageName } from "@/lib/content";
import { isEligibleForCertificate } from "@/lib/progress";
import type { Certificate, CertificateRequest } from "@/lib/types";

function newCertificateId(existing: string[]) {
  const year = new Date().getFullYear();
  for (let i = 0; i < 50; i += 1) {
    const id = `AI4ALL-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (!existing.includes(id)) return id;
  }
  return `AI4ALL-${year}-${Date.now().toString().slice(-5)}`;
}

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin) return NextResponse.json({ error: "Sign in to review certificates." }, { status: 401 });
  if (admin.role !== "admin") {
    return NextResponse.json({ error: "Only an administrator can approve or reject certificate requests." }, { status: 403 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    requestId?: string;
    decision?: "approve" | "reject";
    reason?: string;
  };
  const db = getDb();
  const target = db.requests.find((r) => r.id === body.requestId);
  if (!target) return NextResponse.json({ error: "Request not found." }, { status: 404 });
  if (target.status !== "pending") {
    return NextResponse.json({ error: "This request has already been reviewed." }, { status: 409 });
  }
  if (body.decision !== "approve" && body.decision !== "reject") {
    return NextResponse.json({ error: "Choose an approve or reject decision." }, { status: 400 });
  }
  const reason = (body.reason ?? "").trim();
  if (body.decision === "reject" && reason.length < 3) {
    return NextResponse.json({ error: "Add a short reason for the rejection." }, { status: 400 });
  }

  if (body.decision === "approve") {
    const track = trackFor(db, target.userId, target.language, target.courseId);
    if (!isEligibleForCertificate(track)) {
      return NextResponse.json(
        { error: "This student is no longer eligible. Verify all lesson coverage and the assessment before issuing a certificate." },
        { status: 409 },
      );
    }
  }

  const result = updateDb((fresh) => {
    const req = fresh.requests.find((r) => r.id === target.id) as CertificateRequest;

    // Re-check inside the write: a second request must not issue a duplicate certificate.
    if (req.status !== "pending" || fresh.certificates.some((c) => c.requestId === req.id)) {
      return { conflict: true } as const;
    }

    req.decidedAt = new Date().toISOString();
    req.decidedBy = admin.name;

    if (body.decision === "approve") {
      const id = newCertificateId(fresh.certificates.map((c) => c.id));
      const certificate: Certificate = {
        id,
        requestId: req.id,
        userId: req.userId,
        studentName: req.studentName,
        courseTitle: req.courseTitle,
        language: req.language,
        completionDate: new Date().toISOString(),
        issuedAt: new Date().toISOString(),
        quizScore: req.quizScore,
      };
      fresh.certificates.push(certificate);
      req.status = "approved";
      req.certificateId = id;
      addNotification(
        fresh,
        req.userId,
        "Your certificate is approved",
        `Your ${req.courseTitle} certificate (${id}) is ready to download and verify.`,
        "approved",
        "/certificates",
      );
      addActivity(fresh, req.userId, admin.name, "certificate", `Approved certificate ${id} for ${req.studentName}`);
      return { status: "approved", certificateId: id };
    }

    req.status = "rejected";
    req.rejectionReason = reason;
    addNotification(
      fresh,
      req.userId,
      "Certificate request not approved",
      `Reason: ${reason}. You can correct the issue and request again.`,
      "rejected",
      "/certificates",
    );
    addActivity(
      fresh,
      req.userId,
      admin.name,
      "certificate",
      `Rejected the ${languageName(req.language)} certificate request from ${req.studentName}`,
    );
    return { status: "rejected" };
  });

  if ("conflict" in result) {
    return NextResponse.json({ error: "This request has already been reviewed." }, { status: 409 });
  }
  return NextResponse.json({ ok: true, ...result });
}
