import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const exe = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
].find((p) => p && fs.existsSync(p));

const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();
const problems = [];
page.on("console", (msg) => {
  if (msg.type() === "error") problems.push(`console: ${msg.text().slice(0, 200)} @ ${page.url()}`);
});
page.on("pageerror", (err) => problems.push(`pageerror: ${err.message.slice(0, 200)} @ ${page.url()}`));
page.on("response", (res) => {
  if (res.status() >= 500) problems.push(`http ${res.status()}: ${res.url()}`);
});

async function visit(url, email) {
  if (email) {
    await page.request.post(`${BASE}/api/auth/login`, { data: { email, password: "Demo123!" } });
  }
  await page.goto(`${BASE}${url}`, { waitUntil: "load" });
  await page.waitForTimeout(700);
}

await page.request.post(`${BASE}/api/demo/reset`);
await visit("/");
await visit("/login");
await visit("/verify/AI4ALL-2026-0142");
await visit("/learn/ai-fundamentals?lang=si&lesson=m1l1", "student@demo.ai4all.test");
await visit("/dashboard");
await visit("/catalog");
await visit("/certificates");
await visit("/assistant?lesson=m1l1");
await visit("/quiz/ai-fundamentals");
await visit("/admin", "admin@demo.ai4all.test");
await visit("/admin/certificates");
await visit("/admin/analytics");
await visit("/instructor", "instructor@demo.ai4all.test");

await browser.close();
const unique = [...new Set(problems)];
console.log(`checked 13 pages; console/page/network problems: ${unique.length}`);
for (const p of unique) console.log(" -", p);
