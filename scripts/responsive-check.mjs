import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const candidates = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
];
const executablePath = candidates.find((p) => p && fs.existsSync(p));
const widths = [375, 768, 1280, 1440, 1920];
const pages = ["/", "/login", "/dashboard", "/catalog", "/learn/ai-fundamentals?lang=si", "/certificates", "/assistant"];

const browser = await chromium.launch(executablePath ? { executablePath } : {});
const results = [];

for (const width of widths) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  await page.request.post(`${BASE}/api/auth/login`, {
    data: { email: "student@demo.ai4all.test", password: "Demo123!" },
  });
  for (const pathname of pages) {
    await page.goto(`${BASE}${pathname}`, { waitUntil: "load" });
    await page.waitForTimeout(250);
    const metrics = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      innerWidth: window.innerWidth,
      bodyScrollWidth: document.body.scrollWidth,
    }));
    const overflow = metrics.scrollWidth > metrics.innerWidth + 1;
    results.push({ width, pathname, overflow, ...metrics });
    console.log(`${width}px ${pathname} overflow=${overflow} scrollWidth=${metrics.scrollWidth}`);
  }
  await context.close();
}

const bad = results.filter((r) => r.overflow);
console.log(`\nChecked ${results.length} page/viewport combinations. Overflow: ${bad.length}`);
for (const b of bad) console.log("OVERFLOW", b.width, b.pathname, b.scrollWidth, b.innerWidth);
await browser.close();
process.exit(bad.length ? 1 : 0);
