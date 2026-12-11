import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = "http://127.0.0.1:3000";
const OUT = path.join(process.cwd(), "evidence", "screenshots");
const exe = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
].find((p) => p && fs.existsSync(p));

const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const dpage = await desktop.newPage();
await dpage.request.post(`${BASE}/api/auth/login`, { data: { email: "instructor@demo.ai4all.test", password: "Demo123!" } });
await dpage.goto(`${BASE}/instructor`, { waitUntil: "load" });
await dpage.waitForTimeout(800);
await dpage.screenshot({ path: path.join(OUT, "19-instructor-dashboard.png") });
await desktop.close();

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const page = await mobile.newPage();
await page.request.post(`${BASE}/api/auth/login`, { data: { email: "student@demo.ai4all.test", password: "Demo123!" } });
await page.goto(`${BASE}/dashboard`, { waitUntil: "load" });
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, "20-mobile-dashboard.png") });
await page.goto(`${BASE}/learn/ai-fundamentals?lang=si&lesson=m1l1`, { waitUntil: "load" });
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(OUT, "20b-mobile-lesson.png") });
await browser.close();
console.log("recaptured instructor and mobile");
