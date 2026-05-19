// Isolated test: load the game, single navigation flow without rapid scene churn.
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    const errors = [];
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    // Realistic flow: click through scenes by clicking pixels (mouse driven)
    // Disclaimer screen
    await page.mouse.click(640, 640);  // proceed button
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: 'shots/iso_01_menu.png' });

    // From main menu, click "আর্কেড মোড" (top-right)
    await page.mouse.click(830, 230);
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: 'shots/iso_02_partyselect.png' });

    // Click first party (AL - leftmost card)
    await page.mouse.click(180, 380);
    await new Promise(r => setTimeout(r, 600));
    await page.screenshot({ path: 'shots/iso_03_charselect.png' });

    // Click "▶ লড়াই" button  (around position computed from char select layout)
    await page.mouse.click(800, 660);
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'shots/iso_04_help_or_fight.png' });

    // dismiss help if shown
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'shots/iso_05_fight.png' });

    // Some combat
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 80));
    }
    await page.screenshot({ path: 'shots/iso_06_after_attacks.png' });

    console.log('Errors:', errors.length === 0 ? 'NONE' : errors.join('\n'));
    await browser.close();
    process.exit(0);
})();
