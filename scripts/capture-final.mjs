import { chromium } from "@playwright/test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const OUT = path.join(process.cwd(), "evidence", "screenshots", "final");
fs.mkdirSync(OUT, { recursive: true });

const ANSWERS = [
  "Computer systems that perform tasks which normally need human judgement",
  "It improves from examples instead of hand-written rules",
  "Predicting whether an email is spam from previously labelled emails",
  "Verify the citation and the facts against a reliable source",
  "Telling readers that a summary was drafted with an AI tool and reviewing it",
];

const exe = [
  process.env.CHROME_PATH,
  path.join(os.homedir(), "AppData", "Local", "ms-playwright", "chromium-1255", "chrome-win64", "chrome.exe"),
].find((p) => p && fs.existsSync(p));

const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await desktop.newPage();

async function shot(name, fullPage = false) {
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage });
  console.log("captured", name);
}

async function login(email) {
  const res = await page.request.post(`${BASE}/api/auth/login`, {
    data: { email, password: "Demo123!" },
  });
  if (!res.ok()) throw new Error(`login failed for ${email}: ${res.status()}`);
}

async function scenario(name) {
  const res = await page.request.post(`${BASE}/api/demo/scenario`, { data: { scenario: name } });
  if (!res.ok()) throw new Error(`scenario ${name} failed: ${res.status()} ${await res.text()}`);
}

try {
  await page.request.post(`${BASE}/api/demo/reset`);

  // Public
  await page.goto(`${BASE}/`, { waitUntil: "load" });
  await shot("01-landing");
  await shot("01b-landing-full", true);
  await page.goto(`${BASE}/login`, { waitUntil: "load" });
  await shot("02-login");

  // Student
  await login("student@demo.ai4all.test");
  await page.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await shot("03-student-dashboard");
  await page.goto(`${BASE}/catalog`, { waitUntil: "load" });
  await shot("04-catalog");
  await page.goto(`${BASE}/learn/ai-fundamentals?lang=en&lesson=m1l1`, { waitUntil: "load" });
  await page.waitForTimeout(1000);
  await shot("05-learning");
  await page.goto(`${BASE}/learn/ai-fundamentals?lang=si&lesson=m1l1`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await shot("06-sinhala-lesson");
  await page.goto(`${BASE}/learn/ai-fundamentals?lang=ta&lesson=m2l1`, { waitUntil: "load" });
  await page.waitForTimeout(800);
  await shot("07-tamil-lesson");

  // Assistant answer in demo mode
  await page.goto(`${BASE}/assistant?lesson=m1l1`, { waitUntil: "load" });
  const suggestion = page.getByRole("button", { name: "Give me a simple example" });
  await suggestion.click();
  await page.waitForSelector('button[aria-label="Clear conversation"]', { timeout: 20000 });
  await page.waitForTimeout(900);
  await shot("08-ai-assistant");

  // Quiz
  await page.goto(`${BASE}/quiz/ai-fundamentals`, { waitUntil: "load" });
  await shot("09-quiz-intro");
  await page.getByRole("button", { name: "Start assessment" }).click();
  await page.waitForSelector("text=Question 1 of 5");
  await page.getByRole("button", { name: ANSWERS[0] }).click();
  await page.waitForTimeout(400);
  await shot("10-quiz-question");
  // Answer four of five, then show the submission confirmation.
  for (let i = 1; i < ANSWERS.length - 1; i += 1) {
    await page.getByRole("button", { name: "Next" }).click();
    await page.getByRole("button", { name: ANSWERS[i] }).click();
    await page.waitForTimeout(200);
  }
  await page.getByRole("button", { name: "Submit assessment" }).click();
  await page.waitForSelector("text=Submit the assessment?");
  await shot("11-quiz-confirmation");
  await page.getByRole("button", { name: "Keep working" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: ANSWERS[4] }).click();
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await page.waitForSelector("text=You scored", { timeout: 15000 });
  await shot("12-quiz-result");

  // Presentation tools
  await page.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await page.getByRole("button", { name: "Open presentation tools" }).click();
  await page.waitForTimeout(400);
  await shot("13-presentation-tools");
  await page.keyboard.press("Escape");

  // Eligible student, pending certificate
  await page.request.post(`${BASE}/api/auth/demo`, { data: { userId: "u-eligible" } });
  await scenario("pending");
  await page.goto(`${BASE}/certificates`, { waitUntil: "load" });
  await shot("14-certificate-pending");

  // Admin
  await page.request.post(`${BASE}/api/auth/demo`, { data: { userId: "u-admin" } });
  await page.goto(`${BASE}/admin`, { waitUntil: "load" });
  await page.waitForTimeout(700);
  await shot("15-admin-overview");
  await page.goto(`${BASE}/admin/certificates`, { waitUntil: "load" });
  await page.waitForTimeout(500);
  await shot("16-admin-pending-request");

  await page.getByRole("button", { name: "Approve", exact: true }).click();
  await page.getByRole("button", { name: "Approve and issue certificate" }).click();
  await page.waitForSelector("text=Certificate approved and issued", { timeout: 10000 });
  await page.waitForTimeout(700);
  await shot("17-admin-approved");

  const db = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "db.json"), "utf8"));
  const cert = db.certificates.find((c) => c.userId === "u-eligible");

  // Student view + PDF
  await page.request.post(`${BASE}/api/auth/demo`, { data: { userId: "u-eligible" } });
  await page.goto(`${BASE}/certificates`, { waitUntil: "load" });
  await shot("18-student-approved");
  if (cert) {
    const pdfRes = await page.request.get(`${BASE}/api/certificates/${cert.id}/pdf`);
    if (pdfRes.ok()) {
      fs.writeFileSync(path.join(OUT, `19-certificate-${cert.id}.pdf`), await pdfRes.body());
      console.log("downloaded pdf", cert.id);
    }
  }
  if (cert) {
    await page.goto(`${BASE}/verify/${cert.id}`, { waitUntil: "load" });
    await shot("20-verification");
  }

  // Instructor
  await page.request.post(`${BASE}/api/auth/demo`, { data: { userId: "u-instructor" } });
  await page.goto(`${BASE}/instructor`, { waitUntil: "load" });
  await shot("21-instructor-dashboard");

  // Mobile
  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mp = await mobile.newPage();
  await mp.request.post(`${BASE}/api/auth/demo`, { data: { userId: "u-student" } });
  await mp.goto(`${BASE}/dashboard`, { waitUntil: "load" });
  await mp.waitForTimeout(600);
  await mp.screenshot({ path: path.join(OUT, "22-mobile-dashboard.png") });
  await mp.goto(`${BASE}/learn/ai-fundamentals?lang=si&lesson=m1l1`, { waitUntil: "load" });
  await mp.evaluate(() => window.scrollTo(0, 0));
  await mp.waitForTimeout(900);
  await mp.screenshot({ path: path.join(OUT, "23-mobile-lesson.png") });
  await mp.goto(`${BASE}/catalog`, { waitUntil: "load" });
  await mp.waitForTimeout(500);
  await mp.screenshot({ path: path.join(OUT, "24-mobile-catalog.png") });
  await mobile.close();

  await page.request.post(`${BASE}/api/demo/reset`);
  console.log("capture complete");
} finally {
  await browser.close();
}
