// Extended test: walk through disclaimer -> menu -> arcade -> party -> char -> fight start
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox', '--disable-web-security']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    const errors = [];
    page.on('console', m => {
        const t = m.text();
        if (m.type() === 'error' && !t.includes('favicon')) console.log('[ERR]', t);
        if (m.type() === 'warning') console.log('[WARN]', t);
    });
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message + '\n' + e.stack));

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0', timeout: 15000 });
    await new Promise(r => setTimeout(r, 1500));

    const probe = async (label) => {
        const info = await page.evaluate(() => {
            const game = window.RAJNITI?.game;
            if (!game) return 'no_game';
            const active = game.scene.scenes.filter(s => s.scene.isActive() || s.scene.isVisible()).map(s => s.scene.key);
            return active;
        });
        console.log(label, '->', JSON.stringify(info));
    };

    await probe('Initial');

    // Press a key to skip disclaimer
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 800));
    await probe('After Enter (disclaimer skip)');

    // Move down to arcade and select
    await page.keyboard.press('ArrowDown');
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 800));
    await probe('After arcade select');

    // Pick first party
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 800));
    await probe('After party select');

    // Pick first character
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 1500));
    await probe('After char select (should be FightScene)');

    // Wait for round to start, then attempt some attacks
    await new Promise(r => setTimeout(r, 1500));
    await page.keyboard.down('KeyD');
    await new Promise(r => setTimeout(r, 300));
    await page.keyboard.up('KeyD');
    await page.keyboard.press('KeyJ'); // light punch
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.press('KeyK'); // medium kick
    await new Promise(r => setTimeout(r, 500));
    await probe('After attack inputs');

    // Take a screenshot for verification
    await page.screenshot({ path: 'test-screenshot.png', fullPage: false });
    console.log('Screenshot saved.');

    console.log('--- pageerrors ---');
    if (errors.length === 0) console.log('(none)');
    else errors.forEach(e => console.log(e));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error('TEST RUNNER ERROR:', e); process.exit(1); });
