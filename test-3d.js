// Test the 3D fight scene — load it directly and check render + FPS.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox', '--use-gl=swiftshader', '--enable-webgl']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    const errors = [];
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message + '\n' + (e.stack || '')));
    page.on('console', m => {
        if (m.type() === 'error' && !m.text().includes('favicon')) errors.push('CONSOLE: ' + m.text());
    });

    fs.mkdirSync('shots', { recursive: true });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 2000));

    // dismiss disclaimer
    await page.mouse.click(640, 640);
    await new Promise(r => setTimeout(r, 800));
    await page.screenshot({ path: 'shots/3d_01_menu.png' });

    // Add heartbeat
    await page.evaluate(() => {
        window.__hb = 0;
        const tick = () => { window.__hb++; requestAnimationFrame(tick); };
        tick();
    });

    // Jump straight into 3D fight
    await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const visible = game.scene.scenes.find(s => s.scene.isActive() && s.scene.isVisible());
        (visible || game.scene.scenes[0]).scene.start('Fight3DScene', {
            mode: 'arcade',
            p1: 'AL_01',
            p2: 'NCP_04',
            stage: 'MANIK_MIA'
        });
    });
    await new Promise(r => setTimeout(r, 3000));
    await page.screenshot({ path: 'shots/3d_02_manik_mia.png' });

    // Dismiss help if shown
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 1500));
    await page.screenshot({ path: 'shots/3d_03_fight_start.png' });

    // FPS check during combat
    const a = await page.evaluate(() => window.__hb);
    // simulate combat
    for (let i = 0; i < 25; i++) {
        await page.keyboard.press('KeyD');
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 80));
    }
    await new Promise(r => setTimeout(r, 1000));
    const b = await page.evaluate(() => window.__hb);
    const elapsedSec = ((b - a) / 60); // approx if 60fps
    const fps = (b - a) / 4; // 4 seconds elapsed roughly
    console.log(`Frames during combat: ${b - a}, est FPS: ${fps.toFixed(1)}`);

    await page.screenshot({ path: 'shots/3d_04_combat.png' });

    // Try a few more stages
    const stages = ['BAITUL_MUKARRAM', 'TSC', 'PALTAN', 'GULSHAN'];
    for (const stg of stages) {
        await page.evaluate((s) => {
            const game = window.RAJNITI.game;
            const visible = game.scene.scenes.find(sc => sc.scene.isActive() && sc.scene.isVisible() && sc.scene.key !== 'HUDScene');
            visible.scene.start('Fight3DScene', { mode: 'arcade', p1: 'JAMAAT_01', p2: 'BNP_03', stage: s });
        }, stg);
        await new Promise(r => setTimeout(r, 2500));
        await page.keyboard.press('Enter'); // dismiss any help
        await new Promise(r => setTimeout(r, 1500));
        await page.screenshot({ path: `shots/3d_stage_${stg}.png` });
        console.log('shot:', stg);
    }

    console.log('\nERRORS:', errors.length);
    if (errors.length === 0) console.log('  ✅ No errors');
    else errors.forEach(e => console.log('  ❌ ' + e));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error('CRASH:', e); process.exit(1); });
