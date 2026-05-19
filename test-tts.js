// Test that the TTS proxy works and audio plays in browser.
const puppeteer = require('puppeteer-core');

(async () => {
    const browser = await puppeteer.launch({
        executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
        headless: 'new',
        args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required']
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });

    page.on('pageerror', e => console.log('PAGEERROR:', e.message));
    page.on('response', r => {
        if (r.url().includes('/tts')) {
            console.log('TTS resp:', r.status(), 'size:', r.headers()['content-length']);
        }
    });

    await page.goto('http://localhost:8765/', { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 1000));

    // Test playing audio directly via console
    const result = await page.evaluate(async () => {
        try {
            const audio = new Audio('/tts?text=' + encodeURIComponent('খেলা হবে'));
            // wait for it to load
            await new Promise((res, rej) => {
                audio.addEventListener('canplaythrough', res, { once: true });
                audio.addEventListener('error', () => rej('error'), { once: true });
                setTimeout(() => rej('timeout'), 5000);
            });
            return { ok: true, duration: audio.duration, src: audio.src };
        } catch (e) {
            return { ok: false, err: String(e) };
        }
    });
    console.log('Audio fetch test:', JSON.stringify(result));

    // Test through AudioManager
    await page.mouse.click(640, 640); // dismiss disclaimer to allow autoplay
    await new Promise(r => setTimeout(r, 800));

    const result2 = await page.evaluate(async () => {
        try {
            const am = await import('/src/audio/AudioManager.js');
            am.AudioManager.muted = false;
            am.AudioManager.voiceVolume = 1.0;
            await am.AudioManager.playTTSAudio('আমি পলাবো না!');
            return { ok: true };
        } catch (e) {
            return { ok: false, err: String(e) };
        }
    });
    console.log('AudioManager.playTTSAudio test:', JSON.stringify(result2));

    await new Promise(r => setTimeout(r, 2000));

    await browser.close();
    process.exit(0);
})();
