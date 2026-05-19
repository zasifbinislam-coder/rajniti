// Visual roster test — render every character in a gallery + capture screenshot.
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    page.on('pageerror', e => console.log('PAGEERROR:', e.message));

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    const parties = ['AL', 'BNP', 'JAMAAT', 'NCP', 'GOP'];
    for (const partyId of parties) {
        await page.evaluate(({ p }) => {
            const game = window.RAJNITI.game;
            const visible = game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible());
            (visible || game.scene.scenes[0]).scene.start('CharacterSelectScene', { mode: 'arcade', partyId: p, player: 1 });
        }, { p: partyId });
        await new Promise(r => setTimeout(r, 1200));
        await page.screenshot({ path: `shots/roster_${partyId}.png` });
        console.log('shot:', partyId);

        // Cycle through each character so we render all 10 in preview
        for (let i = 0; i < 10; i++) {
            await page.evaluate((idx) => {
                const game = window.RAJNITI.game;
                const cs = game.scene.getScene('CharacterSelectScene');
                if (cs) { cs.selected = idx; cs.refresh(); }
            }, i);
            await new Promise(r => setTimeout(r, 300));
            await page.screenshot({ path: `shots/roster_${partyId}_char${i}.png` });
        }
    }
    console.log('Done!');
    await browser.close();
    process.exit(0);
})();
