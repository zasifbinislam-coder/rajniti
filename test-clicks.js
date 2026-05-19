// Test every button on every screen — click 9 different points across each button area
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 860 });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    // Calculate canvas position at 1600x860 viewport (16:9 = 1.78, viewport 1.86)
    // FIT scales to height-bound: canvas = 1280*(860/720) × 720*(860/720) = 1528 × 860
    // Centered: leftStripe = (1600-1528)/2 = 36px
    const info = await page.evaluate(() => {
        const game = window.RAJNITI?.game;
        const cs = game?.scale.canvasBounds;
        return { x: cs.x, y: cs.y, w: cs.width, h: cs.height };
    });
    console.log('Canvas at:', JSON.stringify(info));
    // game(640, 360) maps to viewport (info.x + 640 * (info.w/1280), info.y + 360 * (info.h/720))

    const sx = info.w / 1280;
    const sy = info.h / 720;
    const toView = (gx, gy) => ({ x: info.x + gx * sx, y: info.y + gy * sy });

    // Disclaimer "▶ সম্মত — শুরু করুন" button at game(640, H-70=650)
    const dbtn = toView(640, 650);
    console.log(`\nDisclaimer button game(640,650) → viewport(${dbtn.x.toFixed(0)},${dbtn.y.toFixed(0)})`);

    // Click 9 points around this button
    const offsets = [{dx:0,dy:0},{dx:-100,dy:0},{dx:100,dy:0},{dx:0,dy:-15},{dx:0,dy:15},
                     {dx:-150,dy:-15},{dx:150,dy:-15},{dx:-150,dy:15},{dx:150,dy:15}];

    for (const o of offsets) {
        // Reset to disclaimer
        await page.evaluate(() => {
            try { localStorage.clear(); } catch (e) {}
            const game = window.RAJNITI.game;
            const cur = game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible() && s.scene.key !== 'HUDScene');
            if (cur) cur.scene.start('DisclaimerScene');
        });
        await new Promise(r => setTimeout(r, 600));
        const before = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        await page.mouse.click(dbtn.x + o.dx, dbtn.y + o.dy);
        await new Promise(r => setTimeout(r, 500));
        const after = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        const worked = before === 'DisclaimerScene' && after === 'MainMenuScene';
        console.log(`  click ${dbtn.x + o.dx},${dbtn.y + o.dy} (offset ${o.dx},${o.dy}): ${worked ? '✅' : '❌'} ${before}→${after}`);
    }

    // Test menu buttons
    console.log('\nMain menu buttons:');
    const menuBtns = [
        { name: 'Story', gx: 442, gy: 250 + 38 },
        { name: 'Arcade', gx: 838, gy: 250 + 38 },
        { name: 'VS', gx: 442, gy: 250 + 38 + 80 },
        { name: 'Training', gx: 838, gy: 250 + 38 + 80 },
        { name: 'Controls', gx: 442, gy: 250 + 38 + 160 },
        { name: 'Settings', gx: 838, gy: 250 + 38 + 160 }
    ];
    for (const btn of menuBtns) {
        await page.evaluate(() => {
            const game = window.RAJNITI.game;
            const cur = game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible() && s.scene.key !== 'HUDScene');
            if (cur) cur.scene.start('MainMenuScene');
        });
        await new Promise(r => setTimeout(r, 600));
        const v = toView(btn.gx, btn.gy);
        const before = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        await page.mouse.click(v.x, v.y);
        await new Promise(r => setTimeout(r, 500));
        const after = await page.evaluate(() => window.RAJNITI.game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible())?.scene.key);
        const changed = before !== after;
        console.log(`  ${btn.name} click viewport(${v.x.toFixed(0)},${v.y.toFixed(0)}): ${changed ? '✅' : '❌'} ${before} → ${after}`);
    }

    await browser.close();
    process.exit(0);
})();
