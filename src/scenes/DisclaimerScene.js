import { AudioManager } from '../audio/AudioManager.js';
import { safeStart, makeButton, drawPanel, FONT_DISPLAY, FONT_BODY } from '../utils/SceneHelper.js';

export class DisclaimerScene extends Phaser.Scene {
    constructor() { super('DisclaimerScene'); }

    create() {
        const W = this.scale.gameSize.width;
        const H = this.scale.gameSize.height;
        const cx = W / 2;

        // BG
        const bg = this.add.graphics();
        bg.fillGradientStyle(0x0a0612, 0x1a0a2e, 0x2a0a0a, 0x0a0612, 1);
        bg.fillRect(0, 0, W, H);
        this._bg = bg;

        this.add.text(cx, 60, '⚠', {
            fontFamily: FONT_BODY, fontSize: '60px', color: '#ffd700'
        }).setOrigin(0.5);

        this.add.text(cx, 130, 'সতর্কীকরণ', {
            fontFamily: FONT_DISPLAY, fontSize: '44px', color: '#ffd700',
            fontStyle: '800', stroke: '#000', strokeThickness: 5
        }).setOrigin(0.5);

        this.add.text(cx, 175, 'DISCLAIMER', {
            fontFamily: '"Press Start 2P", monospace', fontSize: '14px', color: '#ffaa00'
        }).setOrigin(0.5);

        const panelW = Math.min(900, W - 80), panelH = 360;
        const panelX = (W - panelW) / 2;
        const panelY = 220;
        drawPanel(this, panelX, panelY, panelW, panelH, { borderColor: 0xffd700 });

        const body = [
            'এটি একটি সম্পূর্ণ স্যাটায়ার / প্যারোডি গেম।',
            'সব চরিত্র, নাম, সংলাপ ও দৃশ্য কাল্পনিক ও কেরিকেচার।',
            'কোনো রাজনৈতিক দল, ব্যক্তি বা প্রতিষ্ঠানকে',
            'সরাসরি অপমান বা হেয় করা এই গেমের উদ্দেশ্য নয়।',
            '',
            'গেমটি বাংলাদেশের রাজনৈতিক সংস্কৃতির হাস্যরসাত্মক উপস্থাপনা।',
            '',
            'This is a satirical / parody work.',
            'No real persons or parties are endorsed or attacked.'
        ];
        this.add.text(cx, panelY + 30, body.join('\n'), {
            fontFamily: FONT_BODY, fontSize: '19px',
            color: '#dddddd', align: 'center', lineSpacing: 8
        }).setOrigin(0.5, 0);

        makeButton(this, cx, H - 70, '▶ সম্মত — শুরু করুন', () => this.proceed(), {
            width: 380, height: 64, fontSize: '24px'
        });

        this.add.text(cx, H - 25, 'Press ENTER or click to agree', {
            fontFamily: FONT_BODY, fontSize: '12px', color: '#666'
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown-ENTER', () => this.proceed());
        this.input.keyboard.on('keydown-SPACE', () => this.proceed());
        this.input.keyboard.on('keydown-J', () => this.proceed());
        this.input.keyboard.on('keydown-Z', () => this.proceed());

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
        });
    }

    proceed() {
        AudioManager.resume();
        AudioManager.sfx('menu_select');
        safeStart(this, 'MainMenuScene');
    }
}
