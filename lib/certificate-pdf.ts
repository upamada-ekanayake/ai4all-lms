import { PDFDocument, PDFFont, PDFName, PDFString, StandardFonts, degrees, rgb } from "pdf-lib";
import QRCode from "qrcode";
import type { Certificate } from "./types";
import { languageName } from "./content";

const NAVY = rgb(0.055, 0.094, 0.165);
const NAVY_MID = rgb(0.118, 0.192, 0.314);
const TEAL = rgb(0.11, 0.48, 0.44);
const TEAL_LIGHT = rgb(0.48, 0.82, 0.78);
const INK = rgb(0.16, 0.2, 0.27);
const MUTED = rgb(0.4, 0.44, 0.52);
const WHITE = rgb(1, 1, 1);
const FAINT = rgb(0.85, 0.88, 0.92);

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

function fitSize(text: string, font: PDFFont, maxWidth: number, start: number, min: number) {
  let size = start;
  while (size > min && font.widthOfTextAtSize(text, size) > maxWidth) size -= 1;
  return size;
}

/** Long names shrink, then wrap to a second line, so they never run into the QR panel. */
function nameLines(name: string, font: PDFFont) {
  const maxWidth = 520;
  const size = fitSize(name, font, maxWidth, 40, 24);
  if (font.widthOfTextAtSize(name, size) <= maxWidth) return { lines: [name], size };
  const words = name.split(" ");
  const lines: string[] = [""];
  for (const word of words) {
    const current = lines[lines.length - 1];
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
      lines.push(word);
    } else {
      lines[lines.length - 1] = candidate;
    }
  }
  return { lines: lines.slice(0, 2), size };
}

export async function buildCertificatePdf(certificate: Certificate, verifyUrl: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Ai4All Certificate ${certificate.id}`);
  pdf.setAuthor("Ai4All (demonstration prototype)");
  pdf.setSubject(`${certificate.courseTitle} — demonstration certificate`);
  pdf.setCreator("Ai4All Learning Platform");
  pdf.setKeywords(["Ai4All", "certificate", "demonstration", certificate.id]);

  const page = pdf.addPage([842, 595]);
  const { width, height } = page.getSize();
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const oblique = await pdf.embedFont(StandardFonts.HelveticaOblique);
  const mono = await pdf.embedFont(StandardFonts.Courier);

  // Canvas and frame
  page.drawRectangle({ x: 0, y: 0, width, height, color: WHITE });
  page.drawRectangle({ x: 0, y: 0, width, height: 24, color: NAVY });
  page.drawRectangle({ x: 0, y: height - 24, width, height: 24, color: NAVY });
  page.drawRectangle({ x: 0, y: 0, width: 18, height, color: NAVY });
  page.drawRectangle({ x: width - 18, y: 0, width: 18, height, color: NAVY });
  page.drawRectangle({ x: 0, y: 24, width, height: 2, color: TEAL });

  // Watermark sits behind all content so text stays fully legible.
  page.drawText("DEMONSTRATION", {
    x: 236,
    y: 300,
    size: 54,
    font: bold,
    color: rgb(0.955, 0.963, 0.972),
    rotate: degrees(22),
  });

  // Brand block
  page.drawRectangle({ x: 54, y: height - 92, width: 26, height: 26, color: NAVY });
  page.drawCircle({ x: 72, y: height - 71, size: 5.5, color: TEAL_LIGHT });
  page.drawText("Ai4All", { x: 90, y: height - 86, size: 19, font: bold, color: NAVY });
  page.drawText("LEARNING PLATFORM", { x: 90, y: height - 100, size: 6.5, font: regular, color: MUTED });

  page.drawText("CERTIFICATE OF COMPLETION", {
    x: width - 54 - bold.widthOfTextAtSize("CERTIFICATE OF COMPLETION", 9.5),
    y: height - 80,
    size: 9.5,
    font: bold,
    color: TEAL,
  });
  page.drawText("Ai4All Learning Space", {
    x: width - 54 - regular.widthOfTextAtSize("Ai4All Learning Space", 8),
    y: height - 94,
    size: 8,
    font: regular,
    color: MUTED,
  });

  page.drawLine({ start: { x: 54, y: height - 122 }, end: { x: width - 54, y: height - 122 }, thickness: 0.8, color: FAINT });

  // Recipient
  page.drawText("THIS CERTIFICATE IS PRESENTED TO", { x: 54, y: height - 160, size: 8, font: bold, color: MUTED });
  const { lines, size } = nameLines(certificate.studentName, bold);
  lines.forEach((line, i) => {
    page.drawText(line, { x: 54, y: height - 200 - i * (size + 4), size, font: bold, color: NAVY });
  });
  const ruleY = height - 214 - (lines.length - 1) * (size + 4);
  page.drawRectangle({ x: 54, y: ruleY, width: 240, height: 2, color: TEAL });

  page.drawText("has successfully completed the course", { x: 54, y: ruleY - 26, size: 10.5, font: regular, color: MUTED });
  const courseSize = fitSize(certificate.courseTitle, bold, 500, 24, 16);
  page.drawText(certificate.courseTitle, { x: 54, y: ruleY - 54, size: courseSize, font: bold, color: NAVY_MID });

  // Detail grid
  const gridY = 200;
  const cells: [string, string][] = [
    ["COMPLETION DATE", formatDate(certificate.completionDate)],
    ["ISSUE DATE", formatDate(certificate.issuedAt)],
    ["ASSESSMENT SCORE", `${certificate.quizScore}%  ·  Passed`],
    ["LANGUAGE TRACK", languageName(certificate.language)],
  ];
  cells.forEach(([label, value], i) => {
    const x = 54 + (i % 2) * 200;
    const y = gridY - Math.floor(i / 2) * 46;
    page.drawText(label, { x, y: y + 14, size: 6.8, font: bold, color: MUTED });
    page.drawText(value, { x, y, size: 10, font: regular, color: INK });
  });

  // Verification panel
  const panelX = width - 258;
  page.drawRectangle({ x: panelX, y: 138, width: 204, height: 206, color: rgb(0.976, 0.988, 0.984), borderColor: FAINT, borderWidth: 0.8 });
  page.drawText("VERIFY THIS CERTIFICATE", { x: panelX + 16, y: 322, size: 7, font: bold, color: TEAL });
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { margin: 1, width: 360, color: { dark: "#101828", light: "#ffffff" } });
  const qrImage = await pdf.embedPng(qrDataUrl);
  page.drawImage(qrImage, { x: panelX + 16, y: 224, width: 92, height: 92 });
  page.drawText("Scan with a phone", { x: panelX + 118, y: 308, size: 8, font: regular, color: MUTED });
  page.drawText("or open the link", { x: panelX + 118, y: 297, size: 8, font: regular, color: MUTED });
  page.drawText("Certificate ID", { x: panelX + 118, y: 274, size: 6.8, font: bold, color: MUTED });
  page.drawText(certificate.id, { x: panelX + 118, y: 262, size: 7.5, font: mono, color: INK });
  page.drawText("Public record", { x: panelX + 118, y: 242, size: 6.8, font: bold, color: MUTED });
  page.drawText("Demonstration only", { x: panelX + 118, y: 231, size: 7.5, font: regular, color: INK });

  // Full verification URL, including the scheme. The whole block is a PDF link.
  const urlSize = 6.2;
  let remaining = verifyUrl;
  const urlLines: string[] = [];
  while (remaining && urlLines.length < 2) {
    let cut = remaining.length;
    while (cut > 4 && regular.widthOfTextAtSize(remaining.slice(0, cut), urlSize) > 176) cut -= 1;
    urlLines.push(remaining.slice(0, cut));
    remaining = remaining.slice(cut);
  }
  urlLines.forEach((line, i) => {
    page.drawText(line, { x: panelX + 16, y: 207 - i * 9, size: urlSize, font: regular, color: MUTED });
  });

  const link = pdf.context.obj({
    Type: "Annot",
    Subtype: "Link",
    Rect: [panelX + 14, 193, panelX + 194, 218],
    Border: [0, 0, 0],
    A: { Type: "Action", S: "URI", URI: PDFString.of(verifyUrl) },
  });
  page.node.set(PDFName.of("Annots"), pdf.context.obj([link]));

  // Signatures
  page.drawLine({ start: { x: 54, y: 136 }, end: { x: 214, y: 136 }, thickness: 0.7, color: FAINT });
  page.drawText("Dr. Nadeesha Perera", { x: 54, y: 122, size: 9, font: oblique, color: NAVY_MID });
  page.drawText("Course instructor", { x: 54, y: 110, size: 7.5, font: regular, color: MUTED });
  page.drawLine({ start: { x: 234, y: 136 }, end: { x: 394, y: 136 }, thickness: 0.7, color: FAINT });
  page.drawText("Rohan Wickramasinghe", { x: 234, y: 122, size: 9, font: oblique, color: NAVY_MID });
  page.drawText("Platform administrator", { x: 234, y: 110, size: 7.5, font: regular, color: MUTED });

  // Demonstration footer
  page.drawRectangle({ x: 54, y: 54, width: width - 108, height: 34, color: rgb(0.976, 0.988, 0.984) });
  page.drawText("DEMONSTRATION CERTIFICATE", { x: 66, y: 73, size: 7.5, font: bold, color: TEAL });
  page.drawText(
    "Synthetic data. This prototype document is not an accredited qualification and does not represent a real learner record.",
    { x: 66, y: 62, size: 6.8, font: regular, color: MUTED },
  );


  return await pdf.save();
}
