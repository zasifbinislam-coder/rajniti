// Quick screenshot test for the single-column menu
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 900 });
    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    await page.mouse.click(800, 760);
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'shots/single_col_menu.png' });
    await browser.close();
    console.log('Done');
    process.exit(0);
})();
