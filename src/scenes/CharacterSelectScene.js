import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { PARTIES } from '../data/parties.js';
import { getCharactersByParty } from '../data/characters.js';
import { FighterSprite } from '../utils/SpriteFactory.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, makeGhostButton, drawPanel, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

function getFightSceneKey() {
    try {
        const mode = localStorage.getItem('rajniti_render_mode');
        return mode === '2d' ? 'FightScene' : 'Fight3DScene';
    } catch (e) { return 'Fight3DScene'; }
}

export class CharacterSelectScene extends Phaser.Scene {
    constructor() { super('CharacterSelectScene'); }

    init(data) {
        this.mode = data.mode;
        this.partyId = data.partyId;
        this.player = data.player || 1;
        this.player1Char = data.player1Char || null;
    }

    create() {
        const party = PARTIES[this.partyId];
        const chars = getCharactersByParty(this.partyId);

        // Multi-stop BG
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0612, 0x1a0a2e, party.primary, 0x0a0612, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        const dim = this.add.graphics();
        dim.fillStyle(0x000000, 0.55);
        dim.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // Header
        const headerLabel = this.player === 2 ? 'প্লেয়ার ২ — চরিত্র বেছে নিন' : 'চরিত্র বেছে নিন';
        this.add.text(GAME_WIDTH / 2, 32, headerLabel, {
            fontFamily: FONT_DISPLAY, fontSize: '32px', color: '#ffd700',
            stroke: '#000', strokeThickness: 4, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 70, `${party.name} — ${party.slogan}`, {
            fontFamily: FONT_BODY, fontSize: '17px',
            color: '#' + party.accent.toString(16).padStart(6, '0'), fontStyle: '600'
        }).setOrigin(0.5);

        // Grid
        this.cards = [];
        const cols = 5, rows = 2;
        const cardW = 158, cardH = 138, gap = 14;
        const gridW = cols * cardW + (cols - 1) * gap;
        const startX = (GAME_WIDTH - gridW) / 2 + cardW / 2;
        const startY = 110 + cardH / 2;

        chars.forEach((c, i) => {
            const col = i % cols, row = Math.floor(i / cols);
            const x = startX + col * (cardW + gap);
            const y = startY + row * (cardH + gap);
            const card = this.makeCard(x, y, cardW, cardH, c);
            card.character = c;
            this.cards.push(card);
        });

        // Preview panel
        const panelY = 420;
        const panelH = 270;
        drawPanel(this, 20, panelY, GAME_WIDTH - 40, panelH, { borderColor: party.accent });

        // LEFT info
        const infoX = 50;
        let cy = panelY + 22;
        this.previewName = this.add.text(infoX, cy, '', {
            fontFamily: FONT_DISPLAY, fontSize: '30px', color: '#ffffff', fontStyle: '700',
            stroke: '#000', strokeThickness: 2
        }); cy += 42;
        this.previewTitle = this.add.text(infoX, cy, '', {
            fontFamily: FONT_BODY, fontSize: '17px', color: '#ffd700', fontStyle: '600'
        }); cy += 30;
        this.previewArchetype = this.add.text(infoX, cy, '', {
            fontFamily: FONT_PIXEL, fontSize: '11px', color: '#88ff88'
        }); cy += 28;
        this.previewSpecial = this.add.text(infoX, cy, '', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#ff8888',
            wordWrap: { width: 380 }
        }); cy += 28;
        this.previewSuper = this.add.text(infoX, cy, '', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#ffd700',
            wordWrap: { width: 380 }
        }); cy += 36;
        this.previewQuote = this.add.text(infoX, cy, '', {
            fontFamily: FONT_BODY, fontSize: '14px', color: '#aaaaaa',
            fontStyle: 'italic', wordWrap: { width: 380 }
        });

        this.previewArea = { x: GAME_WIDTH / 2 + 100, y: panelY + panelH - 60 };

        // Stats
        const statsX = GAME_WIDTH - 320;
        this.add.text(statsX, panelY + 22, '⚡ স্ট্যাটস', {
            fontFamily: FONT_DISPLAY, fontSize: '20px', color: '#ffd700', fontStyle: '700'
        });
        this.add.rectangle(statsX, panelY + 52, 280, 1, 0xffd700, 0.5).setOrigin(0, 0);

        const STAT_KEYS = [
            { key: 'health', label: 'স্বাস্থ্য' },
            { key: 'power', label: 'শক্তি' },
            { key: 'speed', label: 'গতি' },
            { key: 'technique', label: 'কৌশল' },
            { key: 'range', label: 'রেঞ্জ' }
        ];
        this.statBars = STAT_KEYS.map((s, i) => {
            const y = panelY + 64 + i * 36;
            const lbl = this.add.text(statsX, y, s.label, {
                fontFamily: FONT_BODY, fontSize: '14px', color: '#bbbbbb', fontStyle: '500'
            });
            const valTxt = this.add.text(statsX + 270, y, '', {
                fontFamily: FONT_PIXEL, fontSize: '11px', color: '#ffd700'
            }).setOrigin(1, 0);
            const bgBar = this.add.rectangle(statsX + 92, y + 10, 168, 10, 0x222222).setOrigin(0, 0.5);
            bgBar.setStrokeStyle(1, 0xffd700, 0.4);
            const fillBar = this.add.rectangle(statsX + 93, y + 10, 0, 8, 0xffd700).setOrigin(0, 0.5);
            return { ...s, lbl, valTxt, bgBar, fillBar };
        });

        this.add.text(GAME_WIDTH - 30, panelY - 28, 'WASD/Arrows + ENTER  •  ESC = ফিরে', {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#888'
        }).setOrigin(1, 0.5);

        // Confirm button
        makeButton(this, GAME_WIDTH / 2 + 160, panelY + panelH - 30,
            this.player === 1 && this.mode === 'vs' ? '▶ পরবর্তী প্লেয়ার' : '⚔ লড়াই',
            () => this.choose(),
            { width: 240, height: 50, fontSize: '20px' }
        );

        // Back
        makeGhostButton(this, 100, GAME_HEIGHT - 32, '◀ ফিরে', () => this.back(), {
            width: 140, height: 36, fontSize: '14px'
        });

        this.selected = 0;
        this.refresh();

        this.input.keyboard.on('keydown-LEFT', () => this.move(-1, 0));
        this.input.keyboard.on('keydown-A', () => this.move(-1, 0));
        this.input.keyboard.on('keydown-RIGHT', () => this.move(1, 0));
        this.input.keyboard.on('keydown-D', () => this.move(1, 0));
        this.input.keyboard.on('keydown-UP', () => this.move(0, -1));
        this.input.keyboard.on('keydown-W', () => this.move(0, -1));
        this.input.keyboard.on('keydown-DOWN', () => this.move(0, 1));
        this.input.keyboard.on('keydown-S', () => this.move(0, 1));
        this.input.keyboard.on('keydown-ENTER', () => this.choose());
        this.input.keyboard.on('keydown-J', () => this.choose());
        this.input.keyboard.on('keydown-Z', () => this.choose());
        this.input.keyboard.on('keydown-ESC', () => this.back());
        this.input.keyboard.on('keydown-BACKSPACE', () => this.back());

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
            if (this.previewSprite) this.previewSprite.destroy();
        });
    }

    makeCard(x, y, w, h, c) {
        const container = this.add.container(x, y);
        const bg = this.add.graphics();
        const drawBg = (sel) => {
            bg.clear();
            bg.fillStyle(0x000000, 0.45);
            bg.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 10);
            if (sel) {
                bg.fillStyle(0xffd700, 0.3);
                bg.fillRoundedRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 14);
            }
            bg.fillStyle(c.bodyTint, 0.7);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
            bg.fillStyle(0xffffff, 0.12);
            bg.fillRoundedRect(-w / 2, -h / 2, w, h * 0.4, { tl: 10, tr: 10, bl: 0, br: 0 });
            bg.lineStyle(2, sel ? 0xffd700 : c.accentTint, sel ? 1 : 0.7);
            bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
        };

        // mini portrait
        const portrait = this.add.graphics();
        portrait.fillStyle(0xfaddb1, 1);
        portrait.fillCircle(0, -32, 18);
        portrait.lineStyle(2, 0x000, 0.5);
        portrait.strokeCircle(0, -32, 18);
        portrait.fillStyle(c.bodyTint, 1);
        portrait.fillCircle(0, -36, 16);
        portrait.fillStyle(0xfaddb1, 1);
        portrait.fillRect(-18, -32, 36, 18);
        portrait.fillStyle(c.bodyTint, 1);
        portrait.fillRoundedRect(-15, -14, 30, 36, 4);
        portrait.fillStyle(c.accentTint, 1);
        portrait.fillRect(-15, -2, 30, 4);

        const name = this.add.text(0, 30, c.name, {
            fontFamily: FONT_BODY, fontSize: '14px',
            color: '#ffffff', stroke: '#000', strokeThickness: 2, fontStyle: '700'
        }).setOrigin(0.5);
        const arche = this.add.text(0, 50, c.archetype.toUpperCase(), {
            fontFamily: FONT_PIXEL, fontSize: '8px', color: '#ffd700'
        }).setOrigin(0.5);

        container.add([bg, portrait, name, arche]);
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

    move(dx, dy) {
        AudioManager.sfx('menu_move');
        const cols = 5;
        let col = this.selected % cols;
        let row = Math.floor(this.selected / cols);
        col = (col + dx + cols) % cols;
        row = (row + dy + 2) % 2;
        this.selected = row * cols + col;
        this.refresh();
    }

    refresh() {
        this.cards.forEach((c, i) => {
            const sel = i === this.selected;
            this.tweens.killTweensOf(c);
            c.drawBg(sel);
            c.setScale(sel ? 1.06 : 0.94);
            c.setAlpha(sel ? 1 : 0.6);
        });

        const c = this.cards[this.selected].character;
        this.previewName.setText(c.name + '  (' + c.nameEn + ')');
        this.previewTitle.setText(c.title);
        this.previewArchetype.setText('শ্রেণী: ' + c.archetype.toUpperCase());
        this.previewSpecial.setText('⚡ বিশেষ মুভ: ' + c.special.label);
        this.previewSuper.setText('💥 সুপার মুভ: ' + c.super.label);
        this.previewQuote.setText('"' + c.taunt + '"');

        this.statBars.forEach(b => {
            const v = c.stats[b.key];
            this.tweens.killTweensOf(b.fillBar);
            this.tweens.add({ targets: b.fillBar, width: 16.5 * v, duration: 250 });
            const color = v >= 8 ? 0x44ff66 : v >= 5 ? 0xffd700 : 0xff8888;
            b.fillBar.fillColor = color;
            b.valTxt.setText(v + '/10');
        });

        if (this.previewSprite) this.previewSprite.destroy();
        this.previewSprite = new FighterSprite(this, this.previewArea.x, this.previewArea.y, c, true);
        this.previewSprite.setScale(1.0);
        this.tweens.add({ targets: this.previewSprite, scaleX: 1.04, scaleY: 1.04, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }

    update(time, delta) {
        if (this.previewSprite) this.previewSprite.update(delta, 0, 0, true);
    }

    back() {
        AudioManager.sfx('menu_back');
        safeStart(this, 'PartySelectScene', { mode: this.mode, player: this.player });
    }

    choose() {
        AudioManager.sfx('menu_select');
        const c = this.cards[this.selected].character;

        if (this.mode === 'vs' && this.player === 1) {
            safeStart(this, 'PartySelectScene', { mode: 'vs', player: 2, player1Char: c.id });
            return;
        }

        if (this.mode === 'vs' && this.player === 2) {
            safeStart(this, getFightSceneKey(), {
                mode: 'vs',
                p1: this.player1Char, p2: c.id,
                stage: this.pickStageForChar(c)
            });
            return;
        }

        if (this.mode === 'story') {
            safeStart(this, 'StoryMapScene', { partyId: c.party, characterId: c.id });
            return;
        }

        if (this.mode === 'arcade') {
            const others = ['AL', 'BNP', 'JAMAAT', 'NCP', 'GOP'].filter(p => p !== c.party);
            const oppParty = Phaser.Utils.Array.GetRandom(others);
            const oppList = getCharactersByParty(oppParty);
            const opp = Phaser.Utils.Array.GetRandom(oppList);
            safeStart(this, getFightSceneKey(), {
                mode: 'arcade',
                p1: c.id, p2: opp.id,
                stage: this.pickStageForChar(c)
            });
            return;
        }

        if (this.mode === 'training') {
            const list = getCharactersByParty(c.party);
            const dummy = list.find(x => x.id !== c.id) || list[0];
            safeStart(this, getFightSceneKey(), {
                mode: 'training',
                p1: c.id, p2: dummy.id,
                stage: 'TSC'
            });
        }
    }

    pickStageForChar(c) {
        const map = {
            AL: ['DHANMONDI_32', 'MANIK_MIA', 'PARLIAMENT'],
            BNP: ['PALTAN', 'GULSHAN', 'MANIK_MIA'],
            JAMAAT: ['BAITUL_MUKARRAM', 'PARLIAMENT', 'MANIK_MIA'],
            NCP: ['SHAHBAG', 'TSC', 'DUCSU'],
            GOP: ['DUCSU', 'TSC', 'PRESS_CLUB']
        };
        const list = map[c.party] || ['MANIK_MIA'];
        return Phaser.Utils.Array.GetRandom(list);
    }
}
