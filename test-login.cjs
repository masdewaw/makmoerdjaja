const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  page.on('console', msg => console.log('BROWSER:', msg.text()));
  
  await page.goto('http://localhost:5174/login');
  await page.waitForTimeout(1000);
  
  // Login
  await page.fill('input[type="tel"]', '081234567890');
  await page.fill('input[type="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await page.waitForTimeout(2000);
  console.log('URL after login:', page.url());
  
  // Refresh page
  console.log('Refreshing page...');
  await page.reload();
  
  await page.waitForTimeout(3000);
  console.log('URL after refresh:', page.url());
  
  await browser.close();
})();
