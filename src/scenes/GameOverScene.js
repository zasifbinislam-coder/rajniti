import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { CHARACTERS } from '../data/characters.js';
import { PARTIES } from '../data/parties.js';
import { FighterSprite, POSE } from '../utils/SpriteFactory.js';
import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class GameOverScene extends Phaser.Scene {
    constructor() { super('GameOverScene'); }

    init(data) {
        this.winnerId = data.winnerId;
        this.loserId = data.loserId;
        this.mode = data.mode;
        this.storyContext = data.storyContext;
    }

    create() {
        const loser = CHARACTERS[this.loserId];

        const bg = this.add.graphics();
        bg.fillGradientStyle(0x440000, 0x330000, 0x0a0000, 0x000000, 1);
        bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        this.add.text(GAME_WIDTH / 2, 100, '☠ পরাজয় ☠', {
            fontFamily: FONT_DISPLAY, fontSize: '72px', color: '#ff4444',
            stroke: '#000', strokeThickness: 6, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, 170, 'GAME OVER', {
            fontFamily: FONT_PIXEL, fontSize: '24px', color: '#ffaa00'
        }).setOrigin(0.5);

        const sprite = new FighterSprite(this, GAME_WIDTH / 2, GAME_HEIGHT / 2 + 40, loser, true);
        sprite.setScale(1.8);
        sprite.setPose(POSE.KO, 999999);
        this.previewSprite = sprite;

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT / 2 - 60, loser.name + ' পরাজিত', {
            fontFamily: FONT_DISPLAY, fontSize: '30px', color: '#ffffff', fontStyle: '700',
            stroke: '#000', strokeThickness: 3
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, GAME_HEIGHT - 200, '"' + loser.loseQuote + '"', {
            fontFamily: FONT_BODY, fontSize: '22px', color: '#ffaaaa',
            fontStyle: 'italic'
        }).setOrigin(0.5);

        try { AudioManager.say(loser.loseQuote, { priority: true }); } catch (e) {}

        makeButton(this, GAME_WIDTH / 2 - 150, GAME_HEIGHT - 80, '🔄 আবার চেষ্টা', () => this.retry(), {
            width: 240, height: 54, fontSize: '20px'
        });
        makeButton(this, GAME_WIDTH / 2 + 150, GAME_HEIGHT - 80, '🏠 মূল মেনু', () => {
            AudioManager.sfx('menu_select');
            AudioManager.cancelVoice();
            safeStart(this, 'MainMenuScene');
        }, {
            width: 240, height: 54, fontSize: '20px', bgColor: 0x444444, hoverColor: 0x666666, textColor: '#ffffff'
        });

        this.input.keyboard.on('keydown-ENTER', () => this.retry());
        this.input.keyboard.on('keydown-ESC', () => safeStart(this, 'MainMenuScene'));
        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
            AudioManager.cancelVoice();
        });
    }

    retry() {
        AudioManager.sfx('menu_select');
        AudioManager.cancelVoice();
        if (this.mode === 'story' && this.storyContext) {
            const sc = this.storyContext;
            safeStart(this, 'StoryMapScene', {
                partyId: sc.partyId,
                characterId: sc.characterId,
                progress: sc.progress,
                opponents: sc.opponents
            });
        } else {
            safeStart(this, 'MainMenuScene');
        }
    }

    update(time, delta) {
        if (this.previewSprite) this.previewSprite.update(delta, 0, 0, true);
    }
}
