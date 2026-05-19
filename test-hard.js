// HARD STRESS TEST: chaos clicks, multiple full fights, freeze detection.
// Reports any errors, warnings, or hangs.
const puppeteer = require('puppeteer-core');
const fs = require('fs');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    const errors = [];
    const warnings = [];
    page.on('console', m => {
        const t = m.text();
        if (t.includes('favicon') || t.includes('cdn.jsdelivr')) return;
        if (m.type() === 'error') errors.push('CONSOLE_ERR: ' + t);
        if (m.type() === 'warning') warnings.push('WARN: ' + t);
    });
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

    fs.mkdirSync('shots', { recursive: true });
    const shoot = async (name, ms = 500) => {
        await new Promise(r => setTimeout(r, ms));
        await page.screenshot({ path: `shots/hard_${name}.png` });
    };

    // Add a heartbeat so we can detect freezes
    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
        window.__heartbeat = 0;
        const beat = () => { window.__heartbeat++; requestAnimationFrame(beat); };
        beat();
        localStorage.clear();
    });
    await page.reload({ waitUntil: 'networkidle0' });
    await page.evaluate(() => {
        window.__heartbeat = 0;
        const beat = () => { window.__heartbeat++; requestAnimationFrame(beat); };
        beat();
    });
    await new Promise(r => setTimeout(r, 1500));

    const heartbeatCheck = async (label) => {
        const a = await page.evaluate(() => window.__heartbeat);
        await new Promise(r => setTimeout(r, 800));
        const b = await page.evaluate(() => window.__heartbeat);
        const fps = (b - a) / 0.8;
        if (fps < 5) errors.push(`FREEZE: ${label} — only ${fps.toFixed(1)} fps`);
        return fps;
    };

    const driveClean = async (target, data) => {
        // Mimic the in-game flow — find active visible scene, use its scene plugin to start target.
        await page.evaluate(({ t, d }) => {
            const game = window.RAJNITI.game;
            const visible = game.scene.scenes.find(s =>
                s.scene.isActive() && s.scene.isVisible() && s.scene.key !== 'HUDScene');
            const from = visible || game.scene.scenes[game.scene.scenes.length - 1];
            from.scene.start(t, d);
        }, { t: target, d: data });
        await new Promise(r => setTimeout(r, 350));
    };

    // ============================================================
    // PHASE 1: chaos click spam through every menu
    // ============================================================
    console.log('\n=== PHASE 1: chaos clicks ===');
    await page.mouse.click(640, 640); // dismiss disclaimer
    await new Promise(r => setTimeout(r, 700));

    for (let cycle = 0; cycle < 5; cycle++) {
        // Random clicks all over menu
        for (let i = 0; i < 10; i++) {
            await page.mouse.click(200 + Math.random() * 880, 200 + Math.random() * 320);
            await new Promise(r => setTimeout(r, 50));
        }
        // ESC back
        await page.keyboard.press('Escape');
        await new Promise(r => setTimeout(r, 300));
    }
    const fps1 = await heartbeatCheck('after-chaos');
    console.log(`  fps: ${fps1.toFixed(1)} ${fps1 < 30 ? '⚠' : '✓'}`);
    await shoot('01_after_chaos');

    // Reset to menu
    await driveClean('MainMenuScene');
    await new Promise(r => setTimeout(r, 600));

    // ============================================================
    // PHASE 2: settings page interactions
    // ============================================================
    console.log('\n=== PHASE 2: settings ===');
    await driveClean('SettingsScene');
    await new Promise(r => setTimeout(r, 700));
    await shoot('02_settings');
    // mass click +/- buttons
    for (let i = 0; i < 30; i++) {
        await page.mouse.click(900 + Math.random() * 200, 200 + Math.random() * 250);
        await new Promise(r => setTimeout(r, 30));
    }
    const fps2 = await heartbeatCheck('settings-after-spam');
    console.log(`  fps: ${fps2.toFixed(1)} ${fps2 < 30 ? '⚠' : '✓'}`);

    // ============================================================
    // PHASE 3: full fights with random moves
    // ============================================================
    console.log('\n=== PHASE 3: 3 full fights ===');
    const matchups = [
        { p1: 'AL_03', p2: 'BNP_03', stage: 'MANIK_MIA' },
        { p1: 'JAMAAT_01', p2: 'NCP_01', stage: 'BAITUL_MUKARRAM' },
        { p1: 'GOP_01', p2: 'AL_01', stage: 'DUCSU' }
    ];

    for (let m = 0; m < matchups.length; m++) {
        const mu = matchups[m];
        console.log(`\n  Fight ${m + 1}: ${mu.p1} vs ${mu.p2} @ ${mu.stage}`);
        await driveClean('FightScene', { mode: 'arcade', ...mu });
        await new Promise(r => setTimeout(r, 2500));
        // dismiss help
        await page.keyboard.press('Enter');
        await new Promise(r => setTimeout(r, 1500));
        await shoot(`03_fight${m + 1}_start`);

        // simulate combat for ~12 seconds w/ random keys
        const start = Date.now();
        const keys = ['KeyD', 'KeyA', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyW', 'KeyO'];
        let moves = 0;
        while (Date.now() - start < 12000) {
            const k = keys[Math.floor(Math.random() * keys.length)];
            await page.keyboard.press(k);
            moves++;
            await new Promise(r => setTimeout(r, 80 + Math.random() * 100));
            // periodic heartbeat check
            if (moves % 20 === 0) {
                const a = await page.evaluate(() => window.__heartbeat);
                await new Promise(r => setTimeout(r, 200));
                const b = await page.evaluate(() => window.__heartbeat);
                if ((b - a) < 5) {
                    errors.push(`FREEZE during fight ${m+1} after ${moves} moves`);
                    break;
                }
            }
        }
        const fpsf = await heartbeatCheck(`fight${m+1}-end`);
        console.log(`  fps after ${moves} moves: ${fpsf.toFixed(1)} ${fpsf < 30 ? '⚠' : '✓'}`);
        await shoot(`03_fight${m + 1}_after`);
    }

    // ============================================================
    // PHASE 4: rapid scene transitions (transition lock test)
    // ============================================================
    console.log('\n=== PHASE 4: rapid transitions ===');
    const targets = ['MainMenuScene', 'SettingsScene', 'PartySelectScene', 'CharacterSelectScene'];
    for (let i = 0; i < 30; i++) {
        const t = targets[i % targets.length];
        const data = t === 'PartySelectScene' ? { mode: 'arcade', player: 1 } :
                     t === 'CharacterSelectScene' ? { mode: 'arcade', partyId: 'AL', player: 1 } :
                     null;
        await driveClean(t, data);
        await new Promise(r => setTimeout(r, 80));
    }
    const fps4 = await heartbeatCheck('after-rapid-transitions');
    console.log(`  fps: ${fps4.toFixed(1)} ${fps4 < 30 ? '⚠' : '✓'}`);
    await shoot('04_after_rapid');

    // ============================================================
    // PHASE 5: pause + resume cycle
    // ============================================================
    console.log('\n=== PHASE 5: pause cycles ===');
    await driveClean('FightScene', { mode: 'arcade', p1: 'AL_01', p2: 'BNP_01', stage: 'MANIK_MIA' });
    await new Promise(r => setTimeout(r, 2200));
    await page.keyboard.press('Enter'); // dismiss help (already seen but be safe)
    await new Promise(r => setTimeout(r, 1500));
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press('KeyP');
        await new Promise(r => setTimeout(r, 200));
        await page.keyboard.press('Escape');
        await new Promise(r => setTimeout(r, 200));
    }
    const fps5 = await heartbeatCheck('after-pause-cycles');
    console.log(`  fps: ${fps5.toFixed(1)} ${fps5 < 30 ? '⚠' : '✓'}`);
    await shoot('05_after_pauses');

    // ============================================================
    // FINAL REPORT
    // ============================================================
    console.log('\n' + '='.repeat(60));
    console.log('ERRORS:', errors.length);
    if (errors.length === 0) console.log('  ✅ No errors');
    else errors.forEach(e => console.log('  ❌ ' + e));
    console.log('WARNINGS:', warnings.length);
    if (warnings.length > 0) warnings.slice(0, 5).forEach(w => console.log('  ⚠ ' + w));
    console.log('='.repeat(60));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error('TEST CRASHED:', e); process.exit(1); });
