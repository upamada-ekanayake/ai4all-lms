import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const OUT = path.join(process.cwd(), "evidence", "screenshots");
fs.mkdirSync(OUT, { recursive: true });

const correct = {
  "Which statement best describes artificial intelligence?":
    "Computer systems that perform tasks which normally need human judgement",
  "What makes machine learning different from a traditional program?":
    "It improves from examples instead of hand-written rules",
  "Which task is an example of supervised learning?":
    "Predicting whether an email is spam from previously labelled emails",
  "A generative AI tool gives you a confident answer with a citation. What should you do first?":
    "Verify the citation and the facts against a reliable source",
  "Which action best follows responsible AI practice?":
    "Telling readers that a summary was drafted with an AI tool and reviewing it",
};

function resolveChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
  ];
  return candidates.find((p) => p && fs.existsSync(p));
}

const executablePath = resolveChrome();
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

async function shot(name, fullPage = false) {
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log("captured", name);
}

async function login(email) {
  const res = await page.request.post(`${BASE}/api/auth/login`, {
    data: { email, password: "Demo123!" },
  });
  if (!res.ok()) throw new Error(`login failed for ${email}`);
}

async function stop() {
  await browser.close();
}

try {
  await page.request.post(`${BASE}/api/demo/reset`);

  // 01 / 02 public
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await shot("01-landing-page");
  await shot("01b-landing-page-full", true);
  await page.goto(`${BASE}/login`, { waitUntil: "load" });
  await shot("02-demo-login");

  // Student
  await login("student@demo.ai4all.test");
  await page.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await shot("03-student-dashboard");
  await page.goto(`${BASE}/catalog`, { waitUntil: "load" });
  await shot("04-course-catalog");

  await page.goto(`${BASE}/learn/ai-fundamentals?lang=en&lesson=m2l1`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await shot("05-course-learning");

  await page.goto(`${BASE}/learn/ai-fundamentals?lang=si&lesson=m1l1`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  await shot("06-sinhala-lesson");

  await page.goto(`${BASE}/learn/ai-fundamentals?lang=ta&lesson=m3l2`, { waitUntil: "load" });
  await page.waitForTimeout(600);
  await shot("07-tamil-lesson");

  // AI assistant with a real reply (demo mode without key)
  await page.goto(`${BASE}/assistant?lesson=m2l1`, { waitUntil: "load" });
  const ask = page.getByRole("button", { name: "Explain this in Sinhala" });
  if (await ask.count()) {
    await ask.click();
    await page.waitForSelector("text=Demonstration answer", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(1200);
  }
  await shot("08-ai-assistant");

  // Quiz
  await page.goto(`${BASE}/quiz/ai-fundamentals`, { waitUntil: "load" });
  await shot("09a-quiz-intro");
  await page.getByRole("button", { name: "Start assessment" }).click();
  await page.waitForSelector("text=Question 1 of 5");
  await shot("09-quiz-interface");

  // Real tab switch first; fall back to a dispatched visibility change in headless.
  const other = await context.newPage();
  await other.goto("about:blank");
  await other.bringToFront();
  await page.waitForTimeout(400);
  await page.bringToFront();
  await page.waitForTimeout(600);
  let warned = (await page.locator("text=You left the assessment").count()) > 0;
  if (!warned) {
    await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await page.waitForTimeout(600);
    warned = (await page.locator("text=You left the assessment").count()) > 0;
  }
  await other.close();
  if (warned) await shot("09b-quiz-tab-warning");

  await page.getByRole("button", { name: "Try to ask the AI assistant" }).click();
  await page.waitForSelector("text=Server response 423", { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(500);
  await shot("11-ai-restricted-during-quiz");

  // Answer all questions correctly, then submit.
  for (let i = 0; i < 5; i += 1) {
    const question = await page.locator("h1").first().innerText();
    const answer = correct[question.trim()];
    if (answer) await page.getByRole("button", { name: answer, exact: false }).first().click();
    if (i < 4) await page.getByRole("button", { name: /^Next/ }).click();
    await page.waitForTimeout(200);
  }
  await page.getByRole("button", { name: "Submit assessment" }).click();
  await page.waitForTimeout(700);
  const confirmSubmit = page.getByRole("button", { name: "Submit", exact: true });
  if (await confirmSubmit.count()) await confirmSubmit.click();
  await page.waitForSelector("text=You scored", { timeout: 20000 });
  await page.waitForTimeout(400);
  await shot("10-quiz-results");

  // Certificate request
  await login("eligible@demo.ai4all.test");
  await page.goto(`${BASE}/certificates`, { waitUntil: "load" });
  const requestButton = page.getByRole("button", { name: "Request certificate" }).first();
  if (await requestButton.count()) {
    await requestButton.click();
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: "load" });
  }
  await shot("12-certificate-request");

  // Admin review and approval
  await login("admin@demo.ai4all.test");
  await page.goto(`${BASE}/admin`, { waitUntil: "load" });
  await shot("13-admin-dashboard");
  await page.goto(`${BASE}/admin/certificates`, { waitUntil: "load" });
  await shot("14-pending-certificate-request");
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page.waitForTimeout(2000);
  await shot("15-admin-approval");

  // Student certificate + PDF + verification
  await login("eligible@demo.ai4all.test");
  await page.goto(`${BASE}/certificates`, { waitUntil: "load" });
  await shot("16-approved-student-certificate");
  const verifyLink = page.locator('a[href^="/verify/"]').first();
  const href = await verifyLink.getAttribute("href");
  const certId = href ? href.split("/").pop() : null;
  if (certId) {
    const res = await page.request.get(`${BASE}/api/certificates/${certId}/pdf`);
    if (res.ok()) {
      fs.writeFileSync(path.join(OUT, `17-generated-certificate-${certId}.pdf`), await res.body());
      console.log("captured certificate PDF", certId);
    }
    await page.goto(`${BASE}${href}`, { waitUntil: "load" });
    await shot("18-certificate-verification");
  }

  // Instructor
  await login("instructor@demo.ai4all.test");
  await page.goto(`${BASE}/instructor`, { waitUntil: "load" });
  await shot("19-instructor-dashboard");

  // Mobile
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mpage = await mobile.newPage();
  await mpage.request.post(`${BASE}/api/auth/login`, { data: { email: "student@demo.ai4all.test", password: "Demo123!" } });
  await mpage.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await mpage.waitForTimeout(600);
  await mpage.screenshot({ path: path.join(OUT, "20-mobile-dashboard.png") });
  console.log("captured 20-mobile-dashboard");
  await mpage.goto(`${BASE}/learn/ai-fundamentals?lang=si&lesson=m1l1`, { waitUntil: "load" });
  await mpage.waitForTimeout(700);
  await mpage.screenshot({ path: path.join(OUT, "20b-mobile-lesson.png"), fullPage: false });
  console.log("captured 20b-mobile-lesson");
  await mobile.close();

  // Restore the seeded state for the next presentation.
  await page.request.post(`${BASE}/api/demo/reset`);
  console.log("capture complete");
} finally {
  await stop();
}
