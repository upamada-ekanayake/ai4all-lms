import { describe, expect, it } from "vitest";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { PNG } from "pngjs";
import { LEARNING_STRINGS, QUIZ_STRINGS } from "@/lib/ui-strings";
import { seedDatabase } from "@/lib/seed";
import { weeklyCompletions } from "@/lib/analytics";
import { buildCertificatePdf } from "@/lib/certificate-pdf";
import { PDFDocument } from "pdf-lib";
import type { Certificate } from "@/lib/types";
import { ALL_LESSONS } from "@/lib/content";

const languages = ["en", "si", "ta"] as const;

const certificate: Certificate = {
  id: "AI4ALL-2026-9001",
  requestId: "req-test",
  userId: "u-test",
  studentName: "Alexandria Catherine Montgomery-Wijesinghe Fernando",
  courseTitle: "AI Fundamentals",
  language: "en",
  completionDate: new Date().toISOString(),
  issuedAt: new Date().toISOString(),
  quizScore: 80,
};

describe("multilingual interface copy", () => {
  it("has complete learning strings in every language", () => {
    for (const code of languages) {
      const s = LEARNING_STRINGS[code];
      expect(s.courseContent.length).toBeGreaterThan(2);
      expect(s.nextLesson.length).toBeGreaterThan(2);
      expect(s.ai.suggestions.length).toBeGreaterThanOrEqual(4);
      expect(s.ai.placeholder.length).toBeGreaterThan(2);
      expect(s.ai.lockedBody.length).toBeGreaterThan(10);
      expect(s.lessonsComplete(3, 6)).toContain("3");
    }
  });

  it("has localized assessment instructions in every language", () => {
    for (const code of languages) {
      const q = QUIZ_STRINGS[code];
      expect(q.intro(60)).toContain("60");
      expect(q.integrityPoints.length).toBe(3);
      expect(q.confirmTitle.length).toBeGreaterThan(4);
      expect(q.resultTitle(80)).toContain("80");
    }
    expect(new Set(languages.map((l) => QUIZ_STRINGS[l].intro(60))).size).toBe(3);
  });
});

describe("seeded analytics", () => {
  it("spreads lesson completions across several weeks", () => {
    const db = seedDatabase();
    const dates = db.progress
      .flatMap((t) => Object.values(t.lessons))
      .map((l) => l.completedAt)
      .filter((d): d is string => Boolean(d))
      .map((d) => new Date(d).getTime());
    const spanDays = (Math.max(...dates) - Math.min(...dates)) / 864e5;
    expect(spanDays).toBeGreaterThan(21);

    const weeks = weeklyCompletions(db, 8);
    expect(weeks.filter((w) => w.lessons > 0).length).toBeGreaterThanOrEqual(3);
  });

  it("keeps every progress record on the six-lesson course", () => {
    const db = seedDatabase();
    const ids = new Set(ALL_LESSONS.map((l) => l.id));
    for (const track of db.progress) {
      for (const lessonId of Object.keys(track.lessons)) expect(ids.has(lessonId)).toBe(true);
    }
  });
});

describe("certificate pdf", () => {
  it("handles a long recipient name on one page", async () => {
    const bytes = await buildCertificatePdf(certificate, "http://127.0.0.1:3000/verify/AI4ALL-2026-9001");
    expect(Buffer.from(bytes).toString("latin1").startsWith("%PDF-")).toBe(true);
    expect(bytes.length).toBeGreaterThan(5000);
    const pdf = await PDFDocument.load(bytes);
    expect(pdf.getPageCount()).toBe(1);
    expect(pdf.getTitle()).toContain("AI4ALL-2026-9001");
    const { width, height } = pdf.getPage(0).getSize();
    expect(Math.round(width)).toBe(842);
    expect(Math.round(height)).toBe(595);
  });

  it("encodes the public verification URL in the QR code", async () => {
    const url = "https://ai4all.example/verify/AI4ALL-2026-0142";
    const dataUrl = await QRCode.toDataURL(url, { margin: 1, width: 320 });
    const png = PNG.sync.read(Buffer.from(dataUrl.split(",")[1], "base64"));
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    expect(decoded?.data).toBe(url);
  });
});
