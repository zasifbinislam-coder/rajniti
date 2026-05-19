// Debug: log every click that Phaser detects
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 860 });

    page.on('console', m => {
        const t = m.text();
        if (t.includes('CLICK') || t.includes('HOVER') || t.includes('Phaser')) console.log(t);
    });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    // Inject debug logging
    // skip global input listening - just inspect button positions

    // Reset to disclaimer & dismiss
    await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const d = game.scene.getScene('DisclaimerScene');
        if (d) d.scene.start('MainMenuScene');
    });
    await new Promise(r => setTimeout(r, 800));

    // Inspect MainMenuScene buttons
    const btnsInfo = await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const m = game.scene.getScene('MainMenuScene');
        if (!m || !m.buttons) return 'no buttons';
        return m.buttons.map((b, i) => {
            const wm = b.getWorldTransformMatrix();
            const cs = game.scale.canvasBounds;
            const sx = cs.width / 1280;
            const sy = cs.height / 720;
            return {
                idx: i,
                gameXY: [b.x, b.y],
                viewportXY: [cs.x + b.x * sx, cs.y + b.y * sy],
                size: { w: b.width, h: b.height },
                hitArea: b.input ? { x: b.input.hitArea.x, y: b.input.hitArea.y,
                                     w: b.input.hitArea.width, h: b.input.hitArea.height } : null,
                interactive: !!b.input
            };
        });
    });
    console.log('Buttons:', JSON.stringify(btnsInfo, null, 2));

    // Click at calculated viewport positions
    for (const btn of btnsInfo) {
        const before = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        await page.mouse.click(btn.viewportXY[0], btn.viewportXY[1]);
        await new Promise(r => setTimeout(r, 700));
        const after = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        console.log(`Btn ${btn.idx} click viewport(${btn.viewportXY[0].toFixed(0)},${btn.viewportXY[1].toFixed(0)}): ${before} → ${after}`);
        // reset
        await page.evaluate(() => {
            const game = window.RAJNITI.game;
            const cur = game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible() && s.scene.key !== 'HUDScene');
            if (cur && cur.scene.key !== 'MainMenuScene') cur.scene.start('MainMenuScene');
        });
        await new Promise(r => setTimeout(r, 800));
    }

    await browser.close();
    process.exit(0);
})();
