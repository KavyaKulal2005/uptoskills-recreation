const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/SAMSUNG USER/Documents/zendoc/node_modules/playwright');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'reference/recreation_captures');
const EXECUTABLE = process.env.BROWSER_EXECUTABLE_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const BASE_URL = 'http://127.0.0.1:3000';

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const TEST_ROUTES = [
  { path: '/', name: 'homepage-desktop', vp: { width: 1440, height: 900 } },
  { path: '/', name: 'homepage-tablet', vp: { width: 768, height: 1024 } },
  { path: '/', name: 'homepage-mobile', vp: { width: 390, height: 844 } },
  { path: '/intern-with-uptoskills', name: 'internships-desktop', vp: { width: 1440, height: 900 } },
  { path: '/jobdetail/job-59273745', name: 'jobdetail-desktop', vp: { width: 1440, height: 900 } },
  { path: '/ai-interview', name: 'ai-interview-desktop', vp: { width: 1440, height: 900 } },
  { path: '/jobflow', name: 'jobflow-desktop', vp: { width: 1440, height: 900 } },
  { path: '/startupthon', name: 'startupthon-tablet', vp: { width: 768, height: 1024 } },
  { path: '/interns-os/dashboard', name: 'interns-dashboard-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/tasks', name: 'interns-tasks-desktop', vp: { width: 1440, height: 900 } },
  { path: '/login', name: 'login-desktop', vp: { width: 1440, height: 900 } }
];

(async () => {
  console.log('--- STARTING PLAYWRIGHT VERIFICATION & SCREENSHOT CAPTURE ---');
  const browser = await chromium.launch({ headless: true, executablePath: EXECUTABLE });
  const results = [];

  for (const item of TEST_ROUTES) {
    const context = await browser.newContext({
      viewport: item.vp,
      locale: 'en-IN',
      timezoneId: 'Asia/Kolkata'
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    try {
      const url = BASE_URL + item.path;
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(500);

      // Verify DOM and dimensions
      const docMeta = await page.evaluate(() => ({
        title: document.title,
        docWidth: document.documentElement.scrollWidth,
        docHeight: document.documentElement.scrollHeight,
        hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
        h1Text: document.querySelector('h1')?.innerText || '',
        headingsCount: document.querySelectorAll('h1, h2, h3').length,
        buttonsCount: document.querySelectorAll('button, a').length
      }));

      // Viewport screenshot
      const vpFile = path.join(OUT_DIR, `${item.name}-viewport.png`);
      await page.screenshot({ path: vpFile, fullPage: false });

      // Fullpage screenshot
      const fullFile = path.join(OUT_DIR, `${item.name}-full.png`);
      await page.screenshot({ path: fullFile, fullPage: true });

      const statVp = fs.statSync(vpFile);
      const statFull = fs.statSync(fullFile);

      results.push({
        name: item.name,
        path: item.path,
        viewport: item.vp,
        title: docMeta.title,
        docWidth: docMeta.docWidth,
        hasOverflow: docMeta.hasOverflow,
        h1: docMeta.h1Text.slice(0, 50),
        headings: docMeta.headingsCount,
        buttons: docMeta.buttonsCount,
        consoleErrors: consoleErrors.length,
        vpBytes: statVp.size,
        fullBytes: statFull.size,
        status: 'PASS'
      });

      console.log(`✓ ${item.name}: ${docMeta.title} | Overflow: ${docMeta.hasOverflow} | Errors: ${consoleErrors.length}`);
    } catch (err) {
      console.error(`✗ ${item.name} FAILED:`, err.message);
      results.push({ name: item.name, path: item.path, status: 'FAIL', error: err.message });
    } finally {
      await context.close();
    }
  }

  await browser.close();

  const reportPath = path.join(OUT_DIR, 'verification-summary.json');
  fs.writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(`\nVerification complete. Summary written to ${reportPath}`);
})();
