// Headless smoke test: load the game, capture console errors and unhandled rejections.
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
    const logs = [];
    page.on('console', m => logs.push('[' + m.type() + '] ' + m.text()));
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message + '\n' + e.stack));
    page.on('requestfailed', req => errors.push('REQFAIL: ' + req.url() + ' :: ' + req.failure()?.errorText));

    try {
        await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0', timeout: 20000 });
    } catch (e) {
        errors.push('GOTO ERROR: ' + e.message);
    }

    // wait a bit for game to init
    await new Promise(r => setTimeout(r, 3000));

    // try clicking the disclaimer
    try {
        await page.evaluate(() => {
            const el = document.querySelector('canvas');
            if (el) {
                const r = el.getBoundingClientRect();
                console.log('CANVAS_OK ' + r.width + 'x' + r.height);
            } else {
                console.log('NO_CANVAS');
            }
        });
    } catch (e) {
        errors.push('EVAL ERROR: ' + e.message);
    }

    await new Promise(r => setTimeout(r, 1000));

    console.log('--- console logs ---');
    logs.forEach(l => console.log(l));
    console.log('--- errors ---');
    if (errors.length === 0) console.log('(no errors)');
    else errors.forEach(e => console.log(e));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error('TEST RUNNER ERROR:', e); process.exit(1); });
