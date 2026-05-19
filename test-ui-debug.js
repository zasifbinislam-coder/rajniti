// Debug UI issues — screenshot during load + check button clickability
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    // capture early before fonts load
    page.goto('http://localhost:8765/');
    await new Promise(r => setTimeout(r, 200));
    await page.screenshot({ path: 'shots/dbg_loading.png' });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: 'shots/dbg_disclaimer.png' });

    // dismiss disclaimer
    await page.mouse.click(640, 640);
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'shots/dbg_menu.png' });

    // Check element at click points
    const checks = await page.evaluate(() => {
        const checks = [];
        const points = [
            { name: 'menu_story', x: 440, y: 250 },
            { name: 'menu_arcade', x: 830, y: 250 },
            { name: 'menu_settings', x: 830, y: 386 }
        ];
        points.forEach(p => {
            const el = document.elementFromPoint(p.x, p.y);
            checks.push({
                ...p,
                tag: el?.tagName,
                id: el?.id,
                cls: el?.className?.toString?.()?.slice(0, 50),
                style: getComputedStyle(el).pointerEvents
            });
        });
        return checks;
    });
    console.log('Click points:', JSON.stringify(checks, null, 2));

    // Try to actually click
    const before = await page.evaluate(() => {
        const game = window.RAJNITI?.game;
        return game?.scene?.scenes?.filter(s => s.scene.isActive() && s.scene.isVisible()).map(s => s.scene.key);
    });
    console.log('Before click:', before);
    await page.mouse.click(440, 250);
    await new Promise(r => setTimeout(r, 500));
    const after = await page.evaluate(() => {
        const game = window.RAJNITI?.game;
        return game?.scene?.scenes?.filter(s => s.scene.isActive() && s.scene.isVisible()).map(s => s.scene.key);
    });
    console.log('After click:', after);

    await browser.close();
    process.exit(0);
})();
