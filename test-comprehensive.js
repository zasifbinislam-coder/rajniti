// Comprehensive click-everything test that walks every menu path.
// Captures any pageerror, console error or warning that occurs along the way.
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
        if (t.includes('favicon')) return;
        if (m.type() === 'error') errors.push('CONSOLE_ERR: ' + t);
        if (m.type() === 'warning') warnings.push('CONSOLE_WARN: ' + t);
    });
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

    fs.mkdirSync('shots', { recursive: true });

    const shoot = async (name, ms = 600) => {
        await new Promise(r => setTimeout(r, ms));
        await page.screenshot({ path: `shots/v2_${name}.png` });
        console.log('shot:', name);
    };

    const probe = async (label) => {
        const info = await page.evaluate(() => {
            const game = window.RAJNITI?.game;
            if (!game) return 'no_game';
            const visible = game.scene.scenes.filter(s => s.scene.isVisible() && s.scene.isActive()).map(s => s.scene.key);
            return visible;
        });
        console.log(`  [${label}] visible:`, JSON.stringify(info));
    };

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 2000));

    // ===== TEST 1: DISCLAIMER -> MAIN MENU =====
    console.log('\n=== Disclaimer -> MainMenu ===');
    await probe('initial');
    await shoot('01_disclaimer');
    await page.keyboard.press('Enter');
    await probe('after_disclaimer');
    await shoot('02_mainmenu');

    // ===== TEST 2: SETTINGS PAGE =====
    console.log('\n=== Settings ===');
    // Navigate to "settings" - it's now item 5 (controls=4, settings=5 in 6-item layout)
    await page.keyboard.press('ArrowDown'); // row 1
    await page.keyboard.press('ArrowDown'); // row 2
    await page.keyboard.press('ArrowRight'); // settings
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.press('Enter');
    await probe('settings');
    await shoot('03_settings');
    // try clicking volume buttons
    await page.keyboard.press('Escape');
    await probe('back_from_settings');
    await shoot('04_back_from_settings');

    // ===== TEST 3: CONTROLS HELP =====
    console.log('\n=== Controls Help ===');
    await page.keyboard.press('ArrowDown'); // row 1
    await page.keyboard.press('ArrowDown'); // row 2
    // controls is at left col row 2
    await page.keyboard.press('Enter');
    await probe('controls_help');
    await shoot('05_controls_help');
    await page.keyboard.press('Escape');
    await probe('back_from_controls');
    await shoot('06_back_from_controls');

    // ===== TEST 4: STORY MODE =====
    console.log('\n=== Story flow ===');
    // story is item 0 (top-left). Reset selection by pressing Up several times
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowUp');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter'); // pick story
    await probe('party_select');
    await shoot('07_partyselect');
    await page.keyboard.press('Enter'); // pick first party (AL)
    await probe('char_select');
    await shoot('08_charselect');
    await page.keyboard.press('Enter'); // pick first char
    await probe('story_map');
    await shoot('09_storymap');
    await page.keyboard.press('Enter'); // start fight (also dismisses help on first)
    await new Promise(r => setTimeout(r, 1500));
    await probe('fight_or_help');
    await shoot('10_help_or_fight');
    // dismiss help if shown
    await page.keyboard.press('Enter');
    await new Promise(r => setTimeout(r, 1500));
    await probe('fight_started');
    await shoot('11_fight');

    // ===== TEST 5: FIGHT INPUTS =====
    console.log('\n=== Fight inputs ===');
    for (let i = 0; i < 8; i++) {
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 80));
    }
    await page.keyboard.press('KeyU'); // special (might fail if not enough energy)
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.press('KeyW'); // jump
    await new Promise(r => setTimeout(r, 100));
    await page.keyboard.press('KeyK'); // mid kick
    await shoot('12_fight_action', 600);

    // ===== TEST 6: PAUSE =====
    console.log('\n=== Pause ===');
    await page.keyboard.press('KeyP');
    await probe('paused');
    await shoot('13_pause');
    await page.keyboard.press('Escape');
    await probe('resumed');
    await shoot('14_resumed');

    // ===== TEST 7: ESCAPE BACK TO MENU FROM PAUSE =====
    console.log('\n=== Pause -> Menu ===');
    await page.keyboard.press('KeyP');
    await new Promise(r => setTimeout(r, 400));
    // Click "মূল মেনু" (last item)
    await page.evaluate(() => {
        const game = window.RAJNITI.game;
        const pause = game.scene.getScene('PauseScene');
        if (pause && pause.btns) {
            pause.choose('menu', null);
        }
    });
    await probe('back_to_menu_from_pause');
    await shoot('15_back_to_menu');

    // ===== TEST 8: ARCADE QUICK FIGHT =====
    console.log('\n=== Arcade ===');
    await page.keyboard.press('ArrowRight'); // arcade
    await page.keyboard.press('Enter');
    await probe('party_select_arcade');
    await page.keyboard.press('ArrowRight'); // BNP
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter'); // first BNP char
    await new Promise(r => setTimeout(r, 1500));
    await shoot('16_arcade_fight', 800);

    console.log('\n--- ERRORS ---');
    if (errors.length === 0) console.log('  (no errors)');
    else errors.forEach(e => console.log('  ' + e));
    console.log('\n--- WARNINGS ---');
    if (warnings.length === 0) console.log('  (no warnings)');
    else warnings.slice(0, 10).forEach(w => console.log('  ' + w));

    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
