import { describe, expect, it } from "vitest";
import { buildCertificatePdf } from "@/lib/certificate-pdf";
import type { Certificate } from "@/lib/types";

const certificate: Certificate = {
  id: "AI4ALL-2026-9001",
  requestId: "req-test",
  userId: "u-test",
  studentName: "Nethmi Rajapaksa",
  courseTitle: "AI Fundamentals",
  language: "en",
  completionDate: new Date().toISOString(),
  issuedAt: new Date().toISOString(),
  quizScore: 80,
};

describe("certificate PDF", () => {
  it("generates a valid PDF document", async () => {
    const pdf = await buildCertificatePdf(certificate, "http://localhost:3000/verify/AI4ALL-2026-9001");
    expect(pdf.byteLength).toBeGreaterThan(2000);
    const header = Buffer.from(pdf.slice(0, 5)).toString("utf8");
    expect(header).toBe("%PDF-");
  });

  it("embeds the certificate identifier in the document metadata", async () => {
    const bytes = await buildCertificatePdf(certificate, "http://localhost:3000/verify/AI4ALL-2026-9001");
    const { PDFDocument } = await import("pdf-lib");
    const loaded = await PDFDocument.load(bytes);
    expect(loaded.getTitle()).toContain("AI4ALL-2026-9001");
    expect(loaded.getPageCount()).toBe(1);
  });
});
