import { PDFDocument, StandardFonts, rgb, degrees } from "pdf-lib";
import QRCode from "qrcode";
import type { Certificate } from "./types";

const NAVY = rgb(0.055, 0.094, 0.165);
const NAVY_MID = rgb(0.118, 0.192, 0.314);
const TEAL = rgb(0.11, 0.48, 0.44);
const TEAL_LIGHT = rgb(0.48, 0.82, 0.78);
const INK = rgb(0.16, 0.2, 0.27);
const MUTED = rgb(0.4, 0.44, 0.52);
const WHITE = rgb(1, 1, 1);
const FAINT = rgb(0.86, 0.88, 0.92);

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export async function buildCertificatePdf(certificate: Certificate, verifyUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Ai4All Certificate ${certificate.id}`);
  pdf.setAuthor("Ai4All (demonstration prototype)");
  pdf.setSubject(`${certificate.courseTitle} — demonstration certificate`);

  const page = pdf.addPage([842, 595]);
  const { width, height } = page.getSize();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const mono = await pdf.embedFont(StandardFonts.Courier);

  page.drawRectangle({ x: 0, y: 0, width, height, color: NAVY });
  page.drawRectangle({ x: 18, y: 18, width: width - 36, height: height - 36, color: WHITE });
  page.drawRectangle({ x: 18, y: 18, width: width - 36, height: 92, color: NAVY });
  page.drawRectangle({ x: 18, y: 110, width: width - 36, height: 4, color: TEAL });

  // Brand
  page.drawRectangle({ x: 60, y: height - 78, width: 26, height: 26, color: NAVY_MID });
  page.drawCircle({ x: 82, y: height - 58, size: 6, color: TEAL_LIGHT });
  page.drawText("Ai4All", { x: 96, y: height - 72, size: 20, font: bold, color: INK });
  page.drawText("LEARNING PLATFORM", { x: 96, y: height - 86, size: 6.5, font: regular, color: MUTED });

  page.drawText("CERTIFICATE OF COMPLETION", {
    x: width - 60 - bold.widthOfTextAtSize("CERTIFICATE OF COMPLETION", 10),
    y: height - 70,
    size: 10,
    font: bold,
    color: TEAL,
  });
  page.drawText("DEMONSTRATION ISSUE", {
    x: width - 60 - regular.widthOfTextAtSize("DEMONSTRATION ISSUE", 7),
    y: height - 84,
    size: 7,
    font: regular,
    color: MUTED,
  });

  page.drawText("This certificate is presented to", { x: 60, y: height - 150, size: 12, font: regular, color: MUTED });
  const nameSize = certificate.studentName.length > 30 ? 34 : 42;
  page.drawText(certificate.studentName, { x: 60, y: height - 198, size: nameSize, font: bold, color: NAVY });
  page.drawRectangle({ x: 60, y: height - 214, width: 240, height: 2, color: TEAL });

  page.drawText("for successfully completing the course", { x: 60, y: height - 248, size: 12, font: regular, color: MUTED });
  page.drawText(certificate.courseTitle, { x: 60, y: height - 278, size: 25, font: bold, color: NAVY_MID });

  page.drawText("Completion date", { x: 60, y: height - 328, size: 8.5, font: regular, color: MUTED });
  page.drawText(formatDate(certificate.completionDate), { x: 60, y: height - 344, size: 11.5, font: bold, color: INK });
  page.drawText("Issue date", { x: 230, y: height - 328, size: 8.5, font: regular, color: MUTED });
  page.drawText(formatDate(certificate.issuedAt), { x: 230, y: height - 344, size: 11.5, font: bold, color: INK });
  page.drawText("Assessment score", { x: 380, y: height - 328, size: 8.5, font: regular, color: MUTED });
  page.drawText(`${certificate.quizScore}%`, { x: 380, y: height - 344, size: 11.5, font: bold, color: INK });

  // QR
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { margin: 1, width: 320, color: { dark: "#101828", light: "#ffffff" } });
  const qrImage = await pdf.embedPng(qrDataUrl);
  page.drawImage(qrImage, { x: width - 190, y: 150, width: 110, height: 110 });
  page.drawRectangle({ x: width - 190, y: 150, width: 110, height: 110, borderColor: FAINT, borderWidth: 1 });
  page.drawText("Scan to verify", { x: width - 179, y: 138, size: 8, font: regular, color: MUTED });
  page.drawText(certificate.id, { x: width - 190, y: 124, size: 8, font: mono, color: INK });

  // Signatures
  page.drawLine({ start: { x: 60, y: 132 }, end: { x: 230, y: 132 }, thickness: 0.8, color: FAINT });
  page.drawText("Course instructor", { x: 60, y: 118, size: 8.5, font: regular, color: MUTED });
  page.drawText("Signature field (placeholder)", { x: 60, y: 106, size: 6.5, font: regular, color: FAINT });
  page.drawLine({ start: { x: 250, y: 132 }, end: { x: 420, y: 132 }, thickness: 0.8, color: FAINT });
  page.drawText("Platform administrator", { x: 250, y: 118, size: 8.5, font: regular, color: MUTED });
  page.drawText("Signature field (placeholder)", { x: 250, y: 106, size: 6.5, font: regular, color: FAINT });

  page.drawRectangle({ x: 60, y: 52, width: width - 228, height: 34, color: rgb(0.976, 0.988, 0.984) });
  page.drawText("DEMONSTRATION CERTIFICATE", { x: 70, y: 70, size: 7.5, font: bold, color: TEAL });
  page.drawText(
    "Synthetic data. Not an accredited qualification. Ai4All prototype — not a production credential.",
    { x: 70, y: 59, size: 7, font: regular, color: MUTED },
  );

  // Watermark
  page.drawText("DEMONSTRATION", {
    x: 150,
    y: 250,
    size: 62,
    font: bold,
    color: rgb(0.95, 0.96, 0.98),
    rotate: degrees(28),
  });

  return await pdf.save();
}
