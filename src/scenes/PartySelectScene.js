import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { PARTIES, PARTY_ORDER } from '../data/parties.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeGhostButton, FONT_DISPLAY, FONT_BODY, FONT_PIXEL, spawnFloatingParticles } from '../utils/SceneHelper.js';

export class PartySelectScene extends Phaser.Scene {
    constructor() { super('PartySelectScene'); }

    init(data) {
        this.mode = data.mode || 'arcade';
        this.player = data.player || 1;
        this.player1Char = data.player1Char || null;
    }

    create() {
        // BG
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0612, 0x1a1a3a, 0x2a1530, 0x0a0612, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        spawnFloatingParticles(this, 18, 0xffd700);

        // Header bar
        const headerBar = this.add.graphics();
        headerBar.fillStyle(0x000000, 0.5);
        headerBar.fillRect(0, 0, GAME_WIDTH, 130);
        headerBar.lineStyle(2, 0xffd700, 0.5);
        headerBar.lineBetween(0, 130, GAME_WIDTH, 130);

        const title = this.player === 2 ? 'প্লেয়ার ২: দল বেছে নিন' : 'দল বেছে নিন';
        this.add.text(GAME_WIDTH / 2, 50, title, {
            fontFamily: FONT_DISPLAY, fontSize: '42px', color: '#ffd700',
            stroke: '#000', strokeThickness: 5, fontStyle: '800'
        }).setOrigin(0.5);

        const subtitle = ({
            story: 'কাহিনী মোড — চ্যাম্পিয়নশিপের পথ',
            arcade: 'আর্কেড মোড — দ্রুত লড়াই',
            vs: this.player === 2 ? 'প্লেয়ার ২ — প্রতিপক্ষ বেছে নিন' : 'প্লেয়ার ১ — তোমার দল',
            training: 'প্রশিক্ষণ মোড'
        })[this.mode];
        this.add.text(GAME_WIDTH / 2, 100, subtitle, {
            fontFamily: FONT_BODY, fontSize: '18px', color: '#aaaaaa'
        }).setOrigin(0.5);

        // 5 party cards in a row with proper spacing
        this.cards = [];
        const cardW = 200, cardH = 320, gap = 26;
        const totalW = cardW * 5 + gap * 4;
        const startX = (GAME_WIDTH - totalW) / 2 + cardW / 2;
        PARTY_ORDER.forEach((pid, i) => {
            const p = PARTIES[pid];
            const x = startX + i * (cardW + gap);
            const y = GAME_HEIGHT / 2 + 50;
            const card = this.makeCard(x, y, cardW, cardH, p);
            card.partyId = pid;
            this.cards.push(card);
        });

        this.selected = 0;
        this.refresh();

        // Inputs
        this.input.keyboard.on('keydown-LEFT', () => this.move(-1));
        this.input.keyboard.on('keydown-A', () => this.move(-1));
        this.input.keyboard.on('keydown-RIGHT', () => this.move(1));
        this.input.keyboard.on('keydown-D', () => this.move(1));
        this.input.keyboard.on('keydown-ENTER', () => this.choose());
        this.input.keyboard.on('keydown-SPACE', () => this.choose());
        this.input.keyboard.on('keydown-J', () => this.choose());
        this.input.keyboard.on('keydown-Z', () => this.choose());
        this.input.keyboard.on('keydown-ESC', () => this.back());
        this.input.keyboard.on('keydown-BACKSPACE', () => this.back());

        // Back button
        makeGhostButton(this, 100, GAME_HEIGHT - 36, '◀ ফিরে যান', () => this.back(), {
            width: 160, height: 38, fontSize: '15px'
        });

        // Help hint
        this.add.text(GAME_WIDTH - 30, GAME_HEIGHT - 36, '← → বেছে নিতে • ENTER নিশ্চিত করতে', {
            fontFamily: FONT_BODY, fontSize: '13px', color: '#888'
        }).setOrigin(1, 0.5);

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
        });
    }

    makeCard(x, y, w, h, party) {
        const container = this.add.container(x, y);
        const bg = this.add.graphics();
        const drawBg = (selected) => {
            bg.clear();
            // shadow
            bg.fillStyle(0x000000, 0.5);
            bg.fillRoundedRect(-w / 2 + 3, -h / 2 + 6, w, h, 16);
            // glow if selected
            if (selected) {
                bg.fillStyle(party.accent, 0.35);
                bg.fillRoundedRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12, 20);
            }
            // main
            bg.fillStyle(party.primary, 0.92);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h, 16);
            // top sheen
            bg.fillStyle(0xffffff, 0.18);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h * 0.45, { tl: 16, tr: 16, bl: 0, br: 0 });
            // border
            bg.lineStyle(3, selected ? 0xffffff : party.accent, selected ? 1 : 0.7);
            bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 16);
            // inner symbol bg circle
            bg.fillStyle(party.secondary, 1);
            bg.fillCircle(0, -60, 56);
            bg.lineStyle(3, party.accent, 1);
            bg.strokeCircle(0, -60, 56);
        };

        // Symbol
        const sym = this.add.graphics();
        sym.fillStyle(party.primary, 1);
        switch (party.symbol) {
            case 'boat':
                sym.fillTriangle(-32, -50, 32, -50, 0, -22);
                sym.fillRect(-2, -78, 4, 28);
                sym.fillRect(-14, -82, 16, 4);
                break;
            case 'shief':
                sym.fillTriangle(0, -110, -32, -65, 0, -38);
                sym.fillTriangle(0, -110, 32, -65, 0, -38);
                break;
            case 'scale':
                sym.fillRect(-2, -110, 4, 90);
                sym.fillRect(-34, -65, 68, 4);
                sym.fillCircle(-28, -42, 14);
                sym.fillCircle(28, -42, 14);
                break;
            case 'fist':
                sym.fillRoundedRect(-22, -88, 44, 34, 5);
                sym.fillRect(-24, -56, 48, 14);
                break;
            case 'star':
                this.drawStar(sym, 0, -60, 5, 36, 16, party.primary);
                break;
        }

        // party name
        const name = this.add.text(0, 26, party.name, {
            fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#ffffff',
            stroke: '#000', strokeThickness: 3, fontStyle: '700', align: 'center',
            wordWrap: { width: w - 24 }
        }).setOrigin(0.5);

        // English short name
        const shortName = this.add.text(0, 60, party.nameEn, {
            fontFamily: FONT_PIXEL, fontSize: '11px', color: '#ffffff'
        }).setOrigin(0.5).setAlpha(0.7);

        // slogan
        const slogan = this.add.text(0, 84, party.slogan, {
            fontFamily: FONT_BODY, fontSize: '15px', color: '#ffd700', fontStyle: '600'
        }).setOrigin(0.5);

        // description
        const desc = this.add.text(0, 122, party.description, {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#dddddd',
            align: 'center', wordWrap: { width: w - 24 }
        }).setOrigin(0.5);

        container.add([bg, sym, name, shortName, slogan, desc]);
        container.drawBg = drawBg;
        drawBg(false);

        container.setSize(w, h);
        container.setInteractive({
            hitArea: new Phaser.Geom.Rectangle(-w / 2, -h / 2, w, h),
            hitAreaCallback: Phaser.Geom.Rectangle.Contains,
            useHandCursor: true
        });
        container.on('pointerover', () => {
            const i = this.cards.indexOf(container);
            if (i >= 0 && this.selected !== i) { this.selected = i; this.refresh(); AudioManager.sfx('menu_move'); }
        });
        container.on('pointerdown', () => this.choose());
        return container;
    }

    drawStar(g, cx, cy, points, outer, inner, color) {
        g.fillStyle(color, 1);
        const pts = [];
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outer : inner;
            const a = (Math.PI / points) * i - Math.PI / 2;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
        g.fillPoints(pts, true);
    }

    move(dir) {
        AudioManager.sfx('menu_move');
        this.selected = (this.selected + dir + this.cards.length) % this.cards.length;
        this.refresh();
    }

    refresh() {
        this.cards.forEach((c, i) => {
            const sel = i === this.selected;
            this.tweens.killTweensOf(c);
            c.drawBg(sel);
            c.setScale(sel ? 1.06 : 0.94);
            c.setAlpha(sel ? 1 : 0.65);
            if (sel) this.tweens.add({ targets: c, y: c.y - 10, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        });
    }

    choose() {
        AudioManager.sfx('menu_select');
        const partyId = this.cards[this.selected].partyId;
        safeStart(this, 'CharacterSelectScene', {
            mode: this.mode,
            player: this.player,
            partyId,
            player1Char: this.player1Char
        });
    }

    back() {
        AudioManager.sfx('menu_back');
        if (this.mode === 'vs' && this.player === 2) {
            safeStart(this, 'PartySelectScene', { mode: 'vs', player: 1 });
        } else {
            safeStart(this, 'MainMenuScene');
        }
    }
}
