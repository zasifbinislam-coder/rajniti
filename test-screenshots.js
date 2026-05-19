// Capture screenshots of every major scene for visual validation.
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
    await new Promise(r => setTimeout(r, 1500));

    const shoot = async (name, ms = 600) => {
        await new Promise(r => setTimeout(r, ms));
        await page.screenshot({ path: `shots/${name}.png` });
        console.log('shot:', name);
    };

    require('fs').mkdirSync('shots', { recursive: true });

    await shoot('01_disclaimer');

    await page.keyboard.press('Enter');
    await shoot('02_mainmenu');

    // -> story mode
    await page.keyboard.press('Enter');
    await shoot('03_partyselect');

    await page.keyboard.press('Enter');
    await shoot('04_charselect');

    // pick char -> story map
    await page.keyboard.press('Enter');
    await shoot('05_storymap');

    // start the fight
    await page.keyboard.press('Enter');
    await shoot('06_fightstart', 2500);

    // do some combat
    for (let i = 0; i < 10; i++) {
        await page.keyboard.press('KeyD');
        await page.keyboard.press('KeyJ');
        await new Promise(r => setTimeout(r, 100));
    }
    await shoot('07_fight_action', 800);

    // try special move
    await page.keyboard.down('KeyU');
    await new Promise(r => setTimeout(r, 200));
    await page.keyboard.up('KeyU');
    await shoot('08_special', 800);

    // Pause menu
    await page.keyboard.press('KeyP');
    await shoot('09_pause');

    console.log('--- pageerrors ---');
    errors.forEach(e => console.log(e));

    await browser.close();
    process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
