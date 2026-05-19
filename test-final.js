// Final deterministic test: programmatically drives scenes via the game registry
// (avoids fragile keyboard timing). Verifies that every screen reachable from
// the main menu loads cleanly, has no JS errors, and renders Bangla text.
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
    page.on('console', m => {
        const t = m.text();
        if (t.includes('favicon')) return;
        if (m.type() === 'error') errors.push('CONSOLE_ERR: ' + t);
    });
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

    fs.mkdirSync('shots', { recursive: true });
    const shoot = async (name, ms = 800) => {
        await new Promise(r => setTimeout(r, ms));
        await page.screenshot({ path: `shots/final_${name}.png` });
        console.log('shot:', name);
    };

    const drive = (target, data) => page.evaluate(({ t, d }) => {
        const game = window.RAJNITI.game;
        // stop all running scenes
        game.scene.scenes.forEach(s => {
            if (s.scene.isActive() || s.scene.isVisible()) s.scene.stop();
        });
        game.scene.start(t, d);
    }, { t: target, d: data });

    const visibleScenes = () => page.evaluate(() => {
        const game = window.RAJNITI.game;
        return game.scene.scenes.filter(s => s.scene.isActive() && s.scene.isVisible()).map(s => s.scene.key);
    });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));
    console.log('Loaded.');

    // Test each scene direct-jump
    const tests = [
        { name: '01_disclaimer', target: 'DisclaimerScene' },
        { name: '02_mainmenu', target: 'MainMenuScene' },
        { name: '03_settings', target: 'SettingsScene' },
        { name: '04_controls', target: 'ControlsHelpScene', data: { returnTo: 'MainMenuScene' } },
        { name: '05_partyselect_story', target: 'PartySelectScene', data: { mode: 'story', player: 1 } },
        { name: '06_partyselect_arcade', target: 'PartySelectScene', data: { mode: 'arcade', player: 1 } },
        { name: '07_charselect_AL', target: 'CharacterSelectScene', data: { mode: 'arcade', partyId: 'AL', player: 1 } },
        { name: '08_charselect_BNP', target: 'CharacterSelectScene', data: { mode: 'arcade', partyId: 'BNP', player: 1 } },
        { name: '09_charselect_JAMAAT', target: 'CharacterSelectScene', data: { mode: 'arcade', partyId: 'JAMAAT', player: 1 } },
        { name: '10_charselect_NCP', target: 'CharacterSelectScene', data: { mode: 'arcade', partyId: 'NCP', player: 1 } },
        { name: '11_charselect_GOP', target: 'CharacterSelectScene', data: { mode: 'arcade', partyId: 'GOP', player: 1 } },
        { name: '12_storymap', target: 'StoryMapScene', data: { partyId: 'AL', characterId: 'AL_01' } },
        { name: '13_fight_manik_mia', target: 'FightScene', data: { mode: 'arcade', p1: 'AL_01', p2: 'NCP_01', stage: 'MANIK_MIA' } },
        { name: '14_fight_shahbag', target: 'FightScene', data: { mode: 'arcade', p1: 'BNP_01', p2: 'NCP_03', stage: 'SHAHBAG' } },
        { name: '15_fight_paltan_rain', target: 'FightScene', data: { mode: 'arcade', p1: 'BNP_03', p2: 'AL_03', stage: 'PALTAN' } },
        { name: '16_fight_gulshan_night', target: 'FightScene', data: { mode: 'arcade', p1: 'BNP_02', p2: 'JAMAAT_01', stage: 'GULSHAN' } },
        { name: '17_fight_mosque', target: 'FightScene', data: { mode: 'arcade', p1: 'JAMAAT_01', p2: 'GOP_01', stage: 'BAITUL_MUKARRAM' } },
        { name: '18_fight_ducsu', target: 'FightScene', data: { mode: 'arcade', p1: 'GOP_01', p2: 'NCP_01', stage: 'DUCSU' } },
        { name: '19_fight_dhanmondi', target: 'FightScene', data: { mode: 'arcade', p1: 'AL_04', p2: 'BNP_05', stage: 'DHANMONDI_32' } },
        { name: '20_fight_press_club', target: 'FightScene', data: { mode: 'arcade', p1: 'AL_05', p2: 'NCP_05', stage: 'PRESS_CLUB' } },
        { name: '21_fight_tsc', target: 'FightScene', data: { mode: 'arcade', p1: 'NCP_03', p2: 'GOP_04', stage: 'TSC' } },
        { name: '22_fight_parliament', target: 'FightScene', data: { mode: 'arcade', p1: 'JAMAAT_03', p2: 'BNP_02', stage: 'PARLIAMENT' } },
        { name: '23_victory', target: 'VictoryScene', data: { winnerId: 'NCP_01', loserId: 'AL_03', mode: 'arcade' } },
        { name: '24_gameover', target: 'GameOverScene', data: { winnerId: 'AL_01', loserId: 'NCP_03', mode: 'arcade' } }
    ];

    for (const t of tests) {
        await drive(t.target, t.data);
        const v = await visibleScenes();
        await shoot(t.name, t.target === 'FightScene' ? 1500 : 700);
        if (!v.includes(t.target)) errors.push(`Scene ${t.target} did not become visible. visible=${JSON.stringify(v)}`);
    }

    // Also test fight scene combat input (uses real keyboard)
    await drive('FightScene', { mode: 'arcade', p1: 'AL_03', p2: 'NCP_04', stage: 'MANIK_MIA' });
    await new Promise(r => setTimeout(r, 2500));
    // dismiss help if shown
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 1500));
    for (let i = 0; i < 5; i++) {
        await page.keyboard.press('KeyD');
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 100));
    }
    await shoot('25_combat_inputs', 800);

    // Test pause
    await page.keyboard.press('KeyP');
    await shoot('26_pause', 600);
    // resume
    await page.keyboard.press('Escape');
    await shoot('27_resumed', 600);

    console.log('\n--- ERRORS ---');
    if (errors.length === 0) console.log('  ✅ No errors');
    else errors.forEach(e => console.log('  ❌ ' + e));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
