const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch({ executablePath: "C:/Users/upama/AppData/Local/ms-playwright/chromium-1255/chrome-win64/chrome.exe" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://127.0.0.1:3000/api/certificates/AI4ALL-2026-0142/pdf");
  await page.waitForTimeout(3000);
  await page.screenshot({ path: "evidence/regression-testing/R10-PDF.png" });
  await browser.close();
  console.log("done");
})();
