const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const base = "http://127.0.0.1:3000";
const out = "evidence/regression-testing";
fs.mkdirSync(out, { recursive: true });

async function login(page, email) {
  await page.goto(base + "/login");
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', "Demo123!");
  await page.click('button[type="submit"]');
  await page.waitForLoadState("networkidle");
}

(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Users/upama/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  // R07 corrected login text
  await page.goto(base + "/login");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(out, "R07-Login.png"), fullPage: false });

  // Student certificate page clean UI
  await login(page, "student@demo.ai4all.test");
  await page.goto(base + "/certificates");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(out, "R08-Certificate-Page.png"), fullPage: false });

  // Live Gemini response
  await page.goto(base + "/assistant");
  await page.waitForLoadState("networkidle");
  await page.locator("input").first().fill("Explain machine learning using an example from a Sri Lankan supermarket.");
  await page.click('button[aria-label="Send question"]');
  await page.waitForTimeout(8000);
  await page.screenshot({ path: path.join(out, "R11-Live-Gemini.png"), fullPage: false });

  // Admin approval dialog
  await login(page, "admin@demo.ai4all.test");
  await page.goto(base + "/admin/certificates");
  await page.waitForLoadState("networkidle");
  const approveBtn = page.getByRole("button", { name: /Approve/i }).first();
  if (await approveBtn.count()) {
    await approveBtn.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(out, "R09-Approval-Dialog.png"), fullPage: false });
    const cancel = page.getByRole("button", { name: /Cancel/i }).first();
    if (await cancel.count()) await cancel.click();
  }

  // Verification page for an approved certificate
  await page.goto(base + "/verify");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: path.join(out, "R10-Verification-Page.png"), fullPage: false });

  // PDF opened in browser
  // find an approved certificate id from the page? Instead use known API list via fetch
  const cookies = await page.context().cookies();
  // Use node fetch not needed; screenshot a sample PDF URL from seeded data is not known. Skip.

  await browser.close();
  console.log("done");
})();