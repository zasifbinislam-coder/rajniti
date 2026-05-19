// Test at non-16:9 viewport (simulating taskbar reducing height)
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    // simulate a 1600x860 viewport (typical after taskbar)
    await page.setViewport({ width: 1600, height: 860 });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    await page.screenshot({ path: 'shots/non169_disclaimer.png' });

    const info = await page.evaluate(() => {
        const game = window.RAJNITI?.game;
        const ds = game?.scale.displaySize;
        const cs = game?.scale.canvasBounds;
        return {
            display: { w: ds.width, h: ds.height },
            canvas: { x: cs.x, y: cs.y, w: cs.width, h: cs.height }
        };
    });
    console.log('Non-16:9 viewport (1600x860):', JSON.stringify(info));

    // Dismiss disclaimer
    await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const ds = game.scene.getScene('DisclaimerScene');
        if (ds) ds.proceed();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: 'shots/non169_menu.png' });

    await browser.close();
    process.exit(0);
})();
