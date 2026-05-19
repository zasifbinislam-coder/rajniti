// Verify alignment + click hit accuracy on widescreen viewport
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

    // Check disclaimer
    await page.screenshot({ path: 'shots/align2_disclaimer.png' });

    const info = await page.evaluate(() => {
        const game = window.RAJNITI?.game;
        const ds = game?.scale.displaySize;
        const cs = game?.scale.canvasBounds;
        return {
            display: { w: ds.width, h: ds.height },
            canvas: { x: cs.x, y: cs.y, w: cs.width, h: cs.height }
        };
    });
    console.log('Display:', JSON.stringify(info));

    // Dismiss disclaimer programmatically
    await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const ds = game.scene.getScene('DisclaimerScene');
        if (ds) ds.proceed();
    });
    await new Promise(r => setTimeout(r, 1000));
    await page.screenshot({ path: 'shots/align2_menu.png' });

    // Story Mode game position (640 - 220, 230 + 38) at 1.25× scale
    await page.mouse.move(525, 332);
    await new Promise(r => setTimeout(r, 400));
    const sel1 = await page.evaluate(() => window.RAJNITI.game.scene.getScene('MainMenuScene')?.selected);
    console.log('Hover viewport(525,332) → game(420,266) → selected:', sel1, '(expected 0=story)');
    await page.screenshot({ path: 'shots/align2_hover_story.png' });

    await page.mouse.move(1075, 332);
    await new Promise(r => setTimeout(r, 400));
    const sel2 = await page.evaluate(() => window.RAJNITI.game.scene.getScene('MainMenuScene')?.selected);
    console.log('Hover viewport(1075,332) → game(860,266) → selected:', sel2, '(expected 1=arcade)');
    await page.screenshot({ path: 'shots/align2_hover_arcade.png' });

    await browser.close();
    process.exit(0);
})();
