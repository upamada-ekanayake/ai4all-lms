import { chromium } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

// Renders page 1 of a PDF to PNG with pdf.js, for visual inspection of the real PDF.
// Usage: node scripts/render-pdf.mjs <pdf> <png>
const input = process.argv[2];
const output = process.argv[3];
if (!input || !output) {
  console.error("Usage: node scripts/render-pdf.mjs <pdf> <png>");
  process.exit(1);
}

const pdfBytes = fs.readFileSync(input);
const pdfjs = fs.readFileSync(path.join(process.cwd(), "node_modules", "pdfjs-dist", "build", "pdf.mjs"));
const worker = fs.readFileSync(path.join(process.cwd(), "node_modules", "pdfjs-dist", "build", "pdf.worker.mjs"));
const html = `<!doctype html><html><body style="margin:0;background:#0d182a;display:grid;place-items:center;min-height:100vh">
<canvas id="page" style="box-shadow:0 10px 40px rgba(0,0,0,.5)"></canvas>
<script type="module">
  import * as pdfjsLib from "/pdf.mjs";
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/worker.mjs";
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await (await fetch("/cert.pdf")).arrayBuffer()) }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 2 });
  const canvas = document.getElementById("page");
  canvas.width = viewport.width; canvas.height = viewport.height;
  await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
  window.__ready = true;
</script></body></html>`;

const server = http.createServer((req, res) => {
  const url = req.url ?? "/";
  if (url === "/") {
    res.writeHead(200, { "Content-Type": "text/html" }).end(html);
    return;
  }
  if (url === "/pdf.mjs") {
    res.writeHead(200, { "Content-Type": "text/javascript" }).end(pdfjs);
    return;
  }
  if (url === "/worker.mjs") {
    res.writeHead(200, { "Content-Type": "text/javascript" }).end(worker);
    return;
  }
  if (url === "/cert.pdf") {
    res.writeHead(200, { "Content-Type": "application/pdf" }).end(pdfBytes);
    return;
  }
  res.writeHead(404).end();
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;

const exe = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
].find((p) => p && fs.existsSync(p));

const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1800, height: 1300 }, deviceScaleFactor: 1 });
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "load" });
await page.waitForFunction(() => window.__ready === true, undefined, { timeout: 30000 });
await page.locator("#page").screenshot({ path: output });
console.log("rendered", output);
await browser.close();
server.close();
