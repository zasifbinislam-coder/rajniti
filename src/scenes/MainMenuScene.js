import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, FONT_DISPLAY, FONT_BODY, FONT_PIXEL, COLORS, spawnFloatingParticles } from '../utils/SceneHelper.js';

const MENU_ITEMS = [
    { id: 'story', label: 'কাহিনী মোড', sub: 'Story Mode', desc: 'দলকে চ্যাম্পিয়ন বানাও', color: 0xc41e3a, accent: 0xffd700, icon: '🏆' },
    { id: 'arcade', label: 'আর্কেড মোড', sub: 'Arcade', desc: 'দ্রুত একটা ঝগড়া', color: 0xff6b35, accent: 0xffd700, icon: '⚡' },
    { id: 'vs', label: 'মুখোমুখি লড়াই', sub: 'Versus', desc: 'দুজনে এক কীবোর্ডে', color: 0x4b0082, accent: 0xff8800, icon: '⚔' },
    { id: 'training', label: 'প্রশিক্ষণ', sub: 'Training', desc: 'মুভ শেখো', color: 0x006a4e, accent: 0xffd700, icon: '🎯' },
    { id: 'controls', label: 'কন্ট্রোল গাইড', sub: 'Controls', desc: 'কোন বোতাম কী করে', color: 0x1f4e79, accent: 0x88ccff, icon: '🎮' },
    { id: 'settings', label: 'সেটিংস', sub: 'Settings', desc: 'সাউন্ড, ভলিউম, কঠিনতা', color: 0x444444, accent: 0xcccccc, icon: '⚙' }
];

export class MainMenuScene extends Phaser.Scene {
    constructor() { super('MainMenuScene'); }

    create() {
        const W = this.scale.gameSize.width;
        const H = this.scale.gameSize.height;
        const cx = W / 2;

        // Multi-stop animated background
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x1a0a2e, 0x2a0530, 0x3a0a1a, 0x0a0612, 1);
        bg.fillRect(0, 0, W, H);

        // Subtle vignette
        const vignette = this.add.graphics();
        vignette.fillStyle(0x000000, 0.4);
        for (let i = 0; i < 8; i++) {
            vignette.fillRect(0, 0, 80 - i * 10, H);
            vignette.fillRect(W - 80 + i * 10, 0, 80 - i * 10, H);
        }

        // Decorative parliament silhouette at bottom
        const groundY = H - 60;
        const sb = this.add.graphics();
        sb.fillStyle(0x000000, 0.7);
        sb.fillRect(cx - 320, groundY - 40, 640, 40);
        sb.fillRect(cx - 240, groundY - 200, 480, 160);
        // subtle window glow
        sb.fillStyle(0xffd700, 0.15);
        sb.fillCircle(cx, groundY - 130, 50);
        sb.fillTriangle(cx - 130, groundY - 80, cx - 80, groundY - 140, cx - 30, groundY - 80);
        sb.fillRect(cx + 60, groundY - 130, 50, 50);
        // flag
        sb.fillStyle(0x444444, 1);
        sb.fillRect(cx - 2, groundY - 230, 4, 30);
        const flagG = this.add.graphics();
        flagG.fillStyle(0x006a4e, 1);
        flagG.fillRect(cx + 2, groundY - 230, 36, 22);
        flagG.fillStyle(0xf42a41, 1);
        flagG.fillCircle(cx + 16, groundY - 219, 5);

        // crowd silhouettes
        const crowd = this.add.graphics();
        crowd.fillStyle(0x000000, 0.85);
        for (let i = 0; i < 36; i++) {
            const x = (i / 36) * W;
            crowd.fillCircle(x + 8, groundY - 4, 8);
            crowd.fillRect(x + 2, groundY - 12, 14, 14);
        }

        // floating particles for atmosphere
        spawnFloatingParticles(this, 24, 0xffd700);
        spawnFloatingParticles(this, 16, 0xff4444);

        // Title with glow effect
        const titleShadow = this.add.text(cx + 4, 95 + 4, 'রাজনীতি', {
            fontFamily: FONT_DISPLAY, fontSize: '96px', color: '#000000',
            fontStyle: '800'
        }).setOrigin(0.5).setAlpha(0.7);

        const title = this.add.text(cx, 95, 'রাজনীতি', {
            fontFamily: FONT_DISPLAY, fontSize: '96px',
            color: '#ff4444', stroke: '#000000', strokeThickness: 4,
            fontStyle: '800'
        }).setOrigin(0.5);
        this.tweens.add({ targets: [title, titleShadow], scale: 1.04, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

        // English subtitle
        this.add.text(cx, 165, 'THE POLITICAL BRAWL', {
            fontFamily: FONT_PIXEL, fontSize: '20px', color: '#ffd700',
            stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        // Decorative divider
        const div = this.add.graphics();
        div.lineStyle(2, 0xffd700, 0.4);
        div.lineBetween(cx - 200, 200, cx + 200, 200);
        div.fillStyle(0xffd700, 0.8);
        div.fillCircle(cx, 200, 4);

        // Menu buttons in a single centered column
        this.buttons = [];
        const btnW = 460, btnH = 64, gap = 12;
        const totalH = MENU_ITEMS.length * btnH + (MENU_ITEMS.length - 1) * gap;
        const startY = 230;
        MENU_ITEMS.forEach((item, i) => {
            const x = cx;
            const y = startY + i * (btnH + gap) + btnH / 2;
            const btn = this.makeMenuBtn(x, y, btnW, btnH, item, i);
            this.buttons.push(btn);
        });

        this.selected = 0;
        this.refresh();

        // Keyboard
        this.input.keyboard.on('keydown-UP', () => this.move(0, -1));
        this.input.keyboard.on('keydown-W', () => this.move(0, -1));
        this.input.keyboard.on('keydown-DOWN', () => this.move(0, 1));
        this.input.keyboard.on('keydown-S', () => this.move(0, 1));
        this.input.keyboard.on('keydown-LEFT', () => this.move(-1, 0));
        this.input.keyboard.on('keydown-A', () => this.move(-1, 0));
        this.input.keyboard.on('keydown-RIGHT', () => this.move(1, 0));
        this.input.keyboard.on('keydown-D', () => this.move(1, 0));
        this.input.keyboard.on('keydown-ENTER', () => this.choose(MENU_ITEMS[this.selected].id));
        this.input.keyboard.on('keydown-J', () => this.choose(MENU_ITEMS[this.selected].id));
        this.input.keyboard.on('keydown-Z', () => this.choose(MENU_ITEMS[this.selected].id));
        this.input.keyboard.on('keydown-SPACE', () => this.choose(MENU_ITEMS[this.selected].id));

        // Footer
        this.add.text(W - 14, H - 14, 'v1.2 — satirical/parody', {
            fontFamily: FONT_BODY, fontSize: '11px', color: '#888'
        }).setOrigin(1, 1);

        AudioManager.startBGM('menu');

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
        });
    }

    makeMenuBtn(x, y, w, h, item, idx) {
        const container = this.add.container(x, y);
        const bg = this.add.graphics();
        const drawBg = (highlighted) => {
            bg.clear();
            // outer shadow
            bg.fillStyle(0x000000, 0.5);
            bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 14);
            // glow when selected
            if (highlighted) {
                bg.fillStyle(item.accent, 0.3);
                bg.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 18);
            }
            // main fill (gradient feel)
            bg.fillStyle(item.color, 0.95);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
            // top sheen
            bg.fillStyle(0xffffff, 0.15);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h * 0.4, { tl: 14, tr: 14, bl: 0, br: 0 });
            // inner border
            bg.lineStyle(2, highlighted ? 0xffffff : item.accent, highlighted ? 1 : 0.5);
            bg.strokeRoundedRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, 12);
            // outer border
            bg.lineStyle(3, highlighted ? item.accent : 0x000000, highlighted ? 1 : 0.6);
            bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
        };
        const icon = this.add.text(-w / 2 + 32, 0, item.icon, {
            fontFamily: FONT_BODY, fontSize: '32px'
        }).setOrigin(0.5);
        const label = this.add.text(-w / 2 + 80, -14, item.label, {
            fontFamily: FONT_DISPLAY, fontSize: '26px',
            color: '#ffffff', stroke: '#000', strokeThickness: 3, fontStyle: '700'
        }).setOrigin(0, 0.5);
        const sub = this.add.text(-w / 2 + 80, 14, item.desc, {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#dddddd'
        }).setOrigin(0, 0.5);
        const subEn = this.add.text(w / 2 - 16, -h / 2 + 8, item.sub, {
            fontFamily: FONT_PIXEL, fontSize: '9px', color: '#ffffff', alpha: 0.7
        }).setOrigin(1, 0).setAlpha(0.6);

        container.add([bg, icon, label, sub, subEn]);
        // The hit area is the FULL button surface — every pixel inside the visual is clickable.
        // We expand slightly past visual bounds for forgiving clicks and safety margin.
        const pad = 4;
        const hitW = w + pad * 2;
        const hitH = h + pad * 2;
        container.setSize(hitW, hitH);
        const rect = new Phaser.Geom.Rectangle(-hitW / 2, -hitH / 2, hitW, hitH);
        container.setInteractive(rect, Phaser.Geom.Rectangle.Contains);
        if (container.input) container.input.cursor = 'pointer';
        const select = () => {
            if (this.selected !== idx) { this.selected = idx; this.refresh(); AudioManager.sfx('menu_move'); }
        };
        container.on('pointerover', select);
        container.on('pointermove', select);
        container.on('pointerdown', () => {
            select();
            container.setScale(0.97);
            this.time.delayedCall(80, () => container.setScale(this.selected === idx ? 1.04 : 1));
            this.choose(item.id);
        });

        container.drawBg = drawBg;
        drawBg(false);
        return container;
    }

    move(dx, dy) {
        AudioManager.sfx('menu_move');
        const n = MENU_ITEMS.length;
        // Single column — only vertical navigation matters; left/right also move up/down
        const step = dy !== 0 ? dy : dx;
        this.selected = (this.selected + step + n) % n;
        this.refresh();
    }

    refresh() {
        this.buttons.forEach((b, i) => {
            const sel = i === this.selected;
            b.drawBg(sel);
            b.setScale(sel ? 1.04 : 1);
        });
    }

    choose(id) {
        AudioManager.resume();
        AudioManager.sfx('menu_select');
        if (id === 'story' || id === 'arcade' || id === 'vs') {
            AudioManager.stopBGM();
            safeStart(this, 'PartySelectScene', { mode: id, player: 1 });
        } else if (id === 'training') {
            AudioManager.stopBGM();
            safeStart(this, 'PartySelectScene', { mode: 'training', player: 1 });
        } else if (id === 'settings') {
            safeStart(this, 'SettingsScene');
        } else if (id === 'controls') {
            safeStart(this, 'ControlsHelpScene', { returnTo: 'MainMenuScene' });
        }
    }
}
