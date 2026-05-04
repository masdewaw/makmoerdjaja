const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  page.on('console', msg => console.log('BROWSER:', msg.text()));
  
  await page.goto('http://localhost:5174/register');
  await page.waitForTimeout(1000);
  
  // Register
  await page.fill('input[id="name"]', 'Test User');
  await page.fill('input[id="phone"]', '089999999999');
  await page.fill('input[id="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await page.waitForTimeout(2000);
  console.log('URL after register:', page.url());
  
  // Wait to see if it redirects to dashboard
  await page.waitForTimeout(2000);
  
  // Refresh page
  console.log('Refreshing page...');
  await page.reload();
  
  await page.waitForTimeout(3000);
  console.log('URL after refresh:', page.url());
  
  await browser.close();
})();
