// Helpers for scene transitions and consistent UI components.
// All interactive elements use proper hand cursor.

export const FONT_DISPLAY = 'Anek Bangla, Noto Sans Bengali, sans-serif';  // headings
export const FONT_BODY = 'Anek Bangla, Noto Sans Bengali, Hind Siliguri, sans-serif';  // body
export const FONT_PIXEL = '"Press Start 2P", monospace';  // accents
export const FONT_DISPLAY_EN = '"Bebas Neue", sans-serif';  // English display

// Common color palette
export const COLORS = {
    primary: 0xc41e3a,        // crimson
    primaryDark: 0x8b1530,
    accent: 0xffd700,         // gold
    accentBright: 0xffea00,
    bgDark: 0x0a0612,         // deep navy
    bgMid: 0x1a0a2e,
    bgRed: 0x2a0a0a,
    panel: 0x14101e,
    panelLight: 0x1f1830,
    text: '#ffffff',
    textDim: '#bbbbbb',
    textGold: '#ffd700',
    textRed: '#ff4444',
    textGreen: '#44ff88'
};

let _locked = false;

export function isLocked() { return _locked; }

export function lockTransition(ms = 350) {
    _locked = true;
    setTimeout(() => { _locked = false; }, ms);
}

export function safeStart(scene, target, data) {
    if (_locked) return;
    lockTransition();
    if ('speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    scene.scene.start(target, data);
}

export function safeLaunch(scene, target, data) {
    if (_locked) return;
    lockTransition();
    scene.scene.launch(target, data);
}

// Standard menu button factory — gold-bordered, with proper hand cursor.
export function makeButton(scene, x, y, text, onClick, opts = {}) {
    const w = opts.width || 280;
    const h = opts.height || 56;
    const bgColor = opts.bgColor ?? 0xffd700;
    const hoverColor = opts.hoverColor ?? 0xff8c00;
    const textColor = opts.textColor ?? '#000000';
    const fontSize = opts.fontSize || '22px';
    const fontWeight = opts.fontWeight || '700';
    const radius = opts.radius || 12;

    const container = scene.add.container(x, y);
    const bg = scene.add.graphics();
    let cur = bgColor;
    const draw = (color) => {
        cur = color;
        bg.clear();
        // shadow
        bg.fillStyle(0x000000, 0.4);
        bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, radius);
        // main fill
        bg.fillStyle(color, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
        // top highlight
        bg.fillStyle(0xffffff, 0.18);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h * 0.45, { tl: radius, tr: radius, bl: 0, br: 0 });
        // border
        bg.lineStyle(2, 0x000000, 0.5);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
    };
    draw(bgColor);

    const label = scene.add.text(0, 0, text, {
        fontFamily: FONT_BODY,
        fontSize: fontSize,
        color: textColor,
        fontStyle: fontWeight === '700' ? 'bold' : 'normal'
    }).setOrigin(0.5);

    container.add([bg, label]);

    // hand cursor + interactive — hit area extends past visual so any click on button works
    const pad = 14;
    const hitW = w + pad * 2;
    const hitH = h + pad * 2;
    container.setSize(hitW, hitH);
    container.setInteractive(
        new Phaser.Geom.Rectangle(-hitW / 2, -hitH / 2, hitW, hitH),
        Phaser.Geom.Rectangle.Contains,
        { useHandCursor: true }
    );
    // Phaser sometimes ignores the third arg cursor option, set explicitly:
    if (container.input) container.input.cursor = 'pointer';
    container.on('pointerover', () => { draw(hoverColor); container.setScale(1.03); });
    container.on('pointerout', () => { draw(bgColor); container.setScale(1); });
    container.on('pointerdown', () => {
        if (_locked) return;
        container.setScale(0.97);
        scene.time.delayedCall(80, () => container.setScale(1));
        onClick();
    });
    container.drawBg = draw;
    return container;
}

// Outlined "ghost" button — for secondary actions
export function makeGhostButton(scene, x, y, text, onClick, opts = {}) {
    const w = opts.width || 200;
    const h = opts.height || 44;
    const accent = opts.accent ?? 0xffd700;
    const fontSize = opts.fontSize || '16px';

    const container = scene.add.container(x, y);
    const bg = scene.add.graphics();
    const drawBg = (filled) => {
        bg.clear();
        if (filled) {
            bg.fillStyle(accent, 0.2);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        }
        bg.lineStyle(2, accent, filled ? 1 : 0.6);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    drawBg(false);

    const label = scene.add.text(0, 0, text, {
        fontFamily: FONT_BODY, fontSize: fontSize, color: '#ffd700', fontStyle: 'bold'
    }).setOrigin(0.5);

    container.add([bg, label]);
    const pad = 8;
    const hitW = w + pad * 2;
    const hitH = h + pad * 2;
    container.setSize(hitW, hitH);
    container.setInteractive(
        new Phaser.Geom.Rectangle(-hitW / 2, -hitH / 2, hitW, hitH),
        Phaser.Geom.Rectangle.Contains
    );
    if (container.input) container.input.cursor = 'pointer';
    container.on('pointerover', () => { drawBg(true); container.setScale(1.04); });
    container.on('pointerout', () => { drawBg(false); container.setScale(1); });
    container.on('pointerdown', () => {
        if (_locked) return;
        container.setScale(0.96);
        scene.time.delayedCall(80, () => container.setScale(1));
        onClick();
    });
    return container;
}

// Glowy panel background helper
export function drawPanel(scene, x, y, w, h, opts = {}) {
    const radius = opts.radius || 14;
    const bgColor = opts.bgColor ?? 0x14101e;
    const borderColor = opts.borderColor ?? 0xffd700;
    const g = scene.add.graphics();
    // outer glow
    g.fillStyle(borderColor, 0.08);
    g.fillRoundedRect(x - 6, y - 6, w + 12, h + 12, radius + 4);
    // shadow
    g.fillStyle(0x000000, 0.5);
    g.fillRoundedRect(x + 4, y + 6, w, h, radius);
    // main
    g.fillStyle(bgColor, opts.alpha ?? 0.92);
    g.fillRoundedRect(x, y, w, h, radius);
    // top sheen
    g.fillStyle(0xffffff, 0.04);
    g.fillRoundedRect(x, y, w, h * 0.4, { tl: radius, tr: radius, bl: 0, br: 0 });
    // border
    g.lineStyle(2, borderColor, opts.borderAlpha ?? 0.7);
    g.strokeRoundedRect(x, y, w, h, radius);
    return g;
}

// Animated background gradient with slow color shift
export function buildAnimatedBg(scene, palette = ['#1a0a2e', '#0a0612', '#2a0a0a']) {
    const w = scene.scale.gameSize.width;
    const h = scene.scale.gameSize.height;
    const g = scene.add.graphics().setDepth(-1000);
    const draw = (t) => {
        g.clear();
        const c1 = Phaser.Display.Color.HexStringToColor(palette[0]).color;
        const c2 = Phaser.Display.Color.HexStringToColor(palette[1]).color;
        const c3 = Phaser.Display.Color.HexStringToColor(palette[2]).color;
        g.fillGradientStyle(c1, c2, c3, c2, 1);
        g.fillRect(0, 0, w, h);
    };
    draw(0);
    return g;
}

// Floating particle decoration (golden specks)
export function spawnFloatingParticles(scene, count = 30, color = 0xffd700) {
    const w = scene.scale.gameSize.width;
    const h = scene.scale.gameSize.height;
    const particles = [];
    for (let i = 0; i < count; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const r = 1 + Math.random() * 2;
        const p = scene.add.circle(x, y, r, color, 0.6).setDepth(-50);
        scene.tweens.add({
            targets: p,
            y: y - 100 - Math.random() * 200,
            alpha: 0,
            duration: 5000 + Math.random() * 3000,
            repeat: -1,
            delay: Math.random() * 5000,
            onRepeat: () => {
                p.x = Math.random() * w;
                p.y = h + 20;
                p.alpha = 0.6;
            }
        });
        particles.push(p);
    }
    return particles;
}
