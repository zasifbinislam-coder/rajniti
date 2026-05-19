// Debug alignment + click coordinate mapping
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    // Use widescreen viewport to reproduce the alignment issue
    await page.setViewport({ width: 1600, height: 900 });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    // Inspect canvas geometry
    const info = await page.evaluate(() => {
        const phaser = document.querySelector('#game-container canvas');
        const three = document.querySelector('#three-canvas');
        const game = window.RAJNITI?.game;
        const data = {
            viewport: { w: window.innerWidth, h: window.innerHeight },
            phaserCanvas: phaser ? {
                bounds: phaser.getBoundingClientRect(),
                style: { width: phaser.style.width, height: phaser.style.height },
                attrs: { width: phaser.width, height: phaser.height }
            } : null,
            threeCanvas: three ? {
                bounds: three.getBoundingClientRect(),
                visibility: getComputedStyle(three).visibility,
                pointerEvents: getComputedStyle(three).pointerEvents
            } : null,
            phaserScale: game?.scale ? {
                gameSize: { w: game.scale.gameSize.width, h: game.scale.gameSize.height },
                displaySize: { w: game.scale.displaySize.width, h: game.scale.displaySize.height },
                canvasBounds: { x: game.scale.canvasBounds.x, y: game.scale.canvasBounds.y,
                                w: game.scale.canvasBounds.width, h: game.scale.canvasBounds.height }
            } : null
        };
        return data;
    });
    console.log('CANVAS INFO:');
    console.log(JSON.stringify(info, null, 2));

    // dismiss disclaimer
    await page.mouse.click(800, 700);
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'shots/align_menu_1600.png' });

    // Click each menu button position and see what triggers
    const tests = [
        { name: 'TopLeft (story expected)', x: 600, y: 320 },
        { name: 'TopRight (arcade expected)', x: 1000, y: 320 }
    ];
    for (const t of tests) {
        const before = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        await page.mouse.move(t.x, t.y);
        await new Promise(r => setTimeout(r, 200));
        // Check selected state
        const sel = await page.evaluate(() => {
            const m = window.RAJNITI.game.scene.getScene('MainMenuScene');
            return m?.selected;
        });
        console.log(`${t.name}: cursor=(${t.x},${t.y}) → selected=${sel}, scene=${before}`);
    }

    await browser.close();
    process.exit(0);
})();
