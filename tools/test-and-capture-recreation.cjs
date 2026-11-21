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
  // 1. Core Priority Pages (Desktop, Tablet, Mobile)
  { path: '/', name: 'homepage-desktop', vp: { width: 1440, height: 900 } },
  { path: '/', name: 'homepage-tablet', vp: { width: 768, height: 1024 } },
  { path: '/', name: 'homepage-mobile', vp: { width: 390, height: 844 } },
  { path: '/intern-with-uptoskills', name: 'internships-desktop', vp: { width: 1440, height: 900 } },
  { path: '/intern-with-uptoskills', name: 'internships-mobile', vp: { width: 390, height: 844 } },
  { path: '/jobdetail/job-59273745', name: 'jobdetail-desktop', vp: { width: 1440, height: 900 } },
  { path: '/homejobs', name: 'homejobs-desktop', vp: { width: 1440, height: 900 } },
  { path: '/jobflow', name: 'jobflow-desktop', vp: { width: 1440, height: 900 } },
  { path: '/startupthon', name: 'startupthon-tablet', vp: { width: 768, height: 1024 } },
  { path: '/ai-interview', name: 'ai-interview-desktop', vp: { width: 1440, height: 900 } },
  { path: '/ai-assessment', name: 'ai-assessment-desktop', vp: { width: 1440, height: 900 } },
  { path: '/ai-resume-builder', name: 'ai-resume-builder-desktop', vp: { width: 1440, height: 900 } },
  
  // 2. Newly Implemented Public Static Routes
  { path: '/job-fairs', name: 'job-fairs-desktop', vp: { width: 1440, height: 900 } },
  { path: '/job-fairs', name: 'job-fairs-mobile', vp: { width: 390, height: 844 } },
  { path: '/leagues/all', name: 'leagues-all-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/hall-of-fame', name: 'leagues-hall-of-fame-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/how-it-works', name: 'leagues-how-it-works-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/claim', name: 'leagues-claim-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/pro-rewards', name: 'leagues-pro-rewards-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/community', name: 'leagues-community-desktop', vp: { width: 1440, height: 900 } },
  { path: '/arena/topics', name: 'arena-topics-desktop', vp: { width: 1440, height: 900 } },
  { path: '/arena/leetcode-alternative', name: 'arena-leetcode-alternative-desktop', vp: { width: 1440, height: 900 } },
  { path: '/events/community', name: 'events-community-desktop', vp: { width: 1440, height: 900 } },
  { path: '/help/search', name: 'help-search-desktop', vp: { width: 1440, height: 900 } },
  { path: '/help/guides', name: 'help-guides-desktop', vp: { width: 1440, height: 900 } },
  { path: '/help/faqs', name: 'help-faqs-desktop', vp: { width: 1440, height: 900 } },
  { path: '/rss', name: 'rss-desktop', vp: { width: 1440, height: 900 } },

  // 3. Dynamic Routes with Evidence
  { path: '/events/hackfest', name: 'dynamic-events-detail-desktop', vp: { width: 1440, height: 900 } },
  { path: '/leagues/mlops-fundamentals/view', name: 'dynamic-leagues-detail-desktop', vp: { width: 1440, height: 900 } },
  { path: '/arena/count-pairs-with-equal-digit-sum', name: 'dynamic-arena-problem-desktop', vp: { width: 1440, height: 900 } },
  { path: '/blog-shorts/1794458447648657', name: 'dynamic-blog-shorts-desktop', vp: { width: 1440, height: 900 } },
  { path: '/verify/certificate/CERT-2026-ML902', name: 'dynamic-certificate-verify-desktop', vp: { width: 1440, height: 900 } },

  // 4. Interns OS Pages
  { path: '/interns-os/dashboard', name: 'interns-dashboard-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/tasks', name: 'interns-tasks-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/attendance', name: 'interns-attendance-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/ratings', name: 'interns-ratings-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/certificates', name: 'interns-certificates-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/assistant', name: 'interns-assistant-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/meetings', name: 'interns-meetings-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/requests', name: 'interns-requests-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/social', name: 'interns-social-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/knowledge', name: 'interns-knowledge-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/intern-data', name: 'interns-staff-restricted-desktop', vp: { width: 1440, height: 900 } },
  { path: '/interns-os/forgot-password', name: 'interns-forgot-password-desktop', vp: { width: 1440, height: 900 } },

  // 5. Auth & Fallbacks
  { path: '/login', name: 'login-desktop', vp: { width: 1440, height: 900 } },
  { path: '/register', name: 'register-desktop', vp: { width: 1440, height: 900 } },
  { path: '/admin', name: 'admin-protected-desktop', vp: { width: 1440, height: 900 } }
];

(async () => {
  console.log('--- STARTING PLAYWRIGHT VERIFICATION & SCREENSHOT CAPTURE ---');
  console.log(`Total Target Test Runs: ${TEST_ROUTES.length}`);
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
      await page.waitForTimeout(400);

      // Verify DOM and dimensions
      const docMeta = await page.evaluate(() => ({
        title: document.title,
        docWidth: document.documentElement.scrollWidth,
        docHeight: document.documentElement.scrollHeight,
        hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
        h1Text: document.querySelector('h1')?.innerText || '',
        headingsCount: document.querySelectorAll('h1, h2, h3, h4').length,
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

  console.log(`\n========================================`);
  console.log(`Captures Completed: ${results.filter(r => r.status === 'PASS').length} / ${results.length}`);
  console.log(`Zero Overflow Verified: ${results.filter(r => !r.hasOverflow).length} / ${results.length}`);
  console.log(`Zero Console Errors Verified: ${results.filter(r => r.consoleErrors === 0).length} / ${results.length}`);
  console.log(`Report Saved to: ${reportPath}`);
  console.log(`========================================\n`);
})();
