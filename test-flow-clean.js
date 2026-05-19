// Clean-slate test: clear localStorage and walk one complete flow.
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    const errors = [];
    page.on('pageerror', e => errors.push('PAGEERROR: ' + e.message));

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await page.evaluate(() => { localStorage.clear(); });
    await page.reload({ waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1500));

    const shoot = async (n, ms = 700) => {
        await new Promise(r => setTimeout(r, ms));
        await page.screenshot({ path: `shots/clean_${n}.png` });
        console.log('shot:', n);
    };

    // 1. Disclaimer
    await shoot('01_disclaimer');
    // proceed
    await page.mouse.click(640, 640);
    await shoot('02_menu', 800);

    // 2. Click "সেটিংস" (settings, bottom-right)
    await page.mouse.click(830, 386);
    await shoot('03_settings', 800);
    // try clicking + on first slider (BGM)
    await page.mouse.click(1060, 220);
    await page.mouse.click(1060, 220);
    await shoot('04_settings_adjusted', 400);
    // mute toggle
    await page.mouse.click(800, 150);
    await shoot('05_settings_muted', 400);
    // back to menu
    await page.keyboard.press('Escape');
    await shoot('06_back_to_menu', 800);

    // 3. Click "কন্ট্রোল গাইড" (controls, bottom-left)
    await page.mouse.click(440, 386);
    await shoot('07_controls', 800);
    // close
    await page.keyboard.press('Escape');
    await shoot('08_after_controls', 800);

    // 4. Story flow
    await page.mouse.click(440, 230); // story (top-left)
    await shoot('09_partyselect_story', 800);
    await page.mouse.click(180, 380); // first party
    await shoot('10_charselect', 800);
    await page.mouse.click(800, 660); // লড়াই button
    await shoot('11_storymap', 800);
    await page.mouse.click(640, 650); // start fight button
    await shoot('12_help_popup', 1200); // first fight - should show help
    await page.mouse.click(640, 640); // dismiss help
    await shoot('13_fight_start', 2000);

    // light combat
    for (let i = 0; i < 6; i++) {
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 80));
    }
    await shoot('14_combat', 600);
    // pause
    await page.keyboard.press('KeyP');
    await shoot('15_pause', 600);
    // resume
    await page.keyboard.press('Escape');
    await shoot('16_resumed', 600);

    console.log('Errors:', errors.length === 0 ? 'NONE' : errors.join('\n'));
    await browser.close();
    process.exit(errors.length > 0 ? 1 : 0);
})();
