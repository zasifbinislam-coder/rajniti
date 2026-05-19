import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { CHARACTERS } from '../data/characters.js';
import { PARTIES } from '../data/parties.js';
import { FighterSprite } from '../utils/SpriteFactory.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class VictoryScene extends Phaser.Scene {
    constructor() { super('VictoryScene'); }

    init(data) {
        this.winnerId = data.winnerId;
        this.loserId = data.loserId;
        this.mode = data.mode;
        this.storyContext = data.storyContext;
    }

    create() {
        const winner = CHARACTERS[this.winnerId];
        const wParty = PARTIES[winner.party];

        // BG
        const bg = this.add.graphics();
        bg.fillGradientStyle(wParty.primary, wParty.primary, 0x000000, 0x000000, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        // golden rays
        const rays = this.add.graphics();
        rays.fillStyle(0xffd700, 0.12);
        for (let i = 0; i < 16; i++) {
            const a = (i / 16) * Math.PI * 2;
            const x1 = GAME_WIDTH / 2;
            const y1 = GAME_HEIGHT / 2;
            const r = 900;
            rays.fillTriangle(
                x1, y1,
                x1 + Math.cos(a) * r, y1 + Math.sin(a) * r,
                x1 + Math.cos(a + 0.1) * r, y1 + Math.sin(a + 0.1) * r
            );
        }
        this.tweens.add({ targets: rays, rotation: Math.PI * 2, duration: 60000, repeat: -1 });

        // Banner
        this.add.text(GAME_WIDTH / 2, 70, '🏆 বিজয়! 🏆', {
            fontFamily: FONT_DISPLAY, fontSize: '64px', color: '#ffd700',
            stroke: '#000', strokeThickness: 6, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 130, 'VICTORY', {
            fontFamily: FONT_PIXEL, fontSize: '20px', color: '#ffea00'
        }).setOrigin(0.5);

        // Sprite (animated)
        const sprite = new FighterSprite(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 50, winner, true);
        sprite.setScale(2);
        this.tweens.add({ targets: sprite, y: GAME_HEIGHT / 2 + 30, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 200, winner.name, {
            fontFamily: FONT_DISPLAY, fontSize: '44px', color: '#ffffff',
            stroke: '#000', strokeThickness: 4, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 158, winner.title + '  •  ' + wParty.name, {
            fontFamily: FONT_BODY, fontSize: '20px', color: '#ffd700', fontStyle: '600'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 200, '"' + winner.winQuote + '"', {
            fontFamily: FONT_BODY, fontSize: '24px', color: '#ffffff',
            fontStyle: 'italic', stroke: '#000', strokeThickness: 2
        }).setOrigin(0.5);

        try { AudioManager.say(winner.winQuote, { priority: true }); } catch (e) {}

        this.previewSprite = sprite;

        makeButton(this, GAME_WIDTH / 2, GAME_HEIGHT - 70, this.getContinueLabel(), () => this.continue(), {
            width: 380, height: 60, fontSize: '22px'
        });

        this.input.keyboard.once('keydown-ENTER', () => this.continue());
        this.input.keyboard.once('keydown-SPACE', () => this.continue());
        this.input.keyboard.once('keydown-J', () => this.continue());

        // confetti
        this.confetti = this.add.graphics().setDepth(50);
        this.confettiPieces = [];
        for (let i = 0; i < 80; i++) {
            this.confettiPieces.push({
                x: Math.random() * GAME_WIDTH,
                y: -20 - Math.random() * 200,
                vx: (Math.random() - 0.5) * 80,
                vy: 80 + Math.random() * 100,
                color: Phaser.Utils.Array.GetRandom([0xff4444, 0xffd700, 0x00cc44, 0x4488ff, 0xff88dd, 0xffffff]),
                w: 6, h: 12, r: Math.random() * Math.PI
            });
        }

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
            AudioManager.cancelVoice();
        });
    }

    getContinueLabel() {
        if (this.mode === 'story' && this.storyContext) {
            const next = this.storyContext.progress + 1;
            return next >= this.storyContext.opponents.length ? '🎉 ফাইনাল প্রদর্শন' : '▶ পরবর্তী লড়াই';
        }
        return '▶ মূল মেনু';
    }

    continue() {
        AudioManager.sfx('menu_select');
        AudioManager.cancelVoice();
        if (this.mode === 'story' && this.storyContext) {
            const sc = this.storyContext;
            safeStart(this, 'StoryMapScene', {
                partyId: sc.partyId,
                characterId: sc.characterId,
                progress: sc.progress + 1,
                opponents: sc.opponents
            });
        } else {
            safeStart(this, 'MainMenuScene');
        }
    }

    update(time, delta) {
        if (this.previewSprite) this.previewSprite.update(delta, 0, 0, true);

        const dts = delta / 1000;
        this.confetti.clear();
        this.confettiPieces.forEach(p => {
            p.x += p.vx * dts;
            p.y += p.vy * dts;
            p.r += dts * 2;
            if (p.y > GAME_HEIGHT) { p.y = -20; p.x = Math.random() * GAME_WIDTH; }
            this.confetti.fillStyle(p.color, 1);
            this.confetti.fillRect(p.x, p.y, p.w, p.h);
        });
    }
}
