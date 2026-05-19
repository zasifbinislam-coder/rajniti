import { GAME_WIDTH, GAME_HEIGHT } from '../constants.js';
import { AudioManager } from '../audio/AudioManager.js';
import { makeButton, drawPanel, FONT_DISPLAY, FONT_BODY, FONT_PIXEL } from '../utils/SceneHelper.js';

export class ControlsHelpScene extends Phaser.Scene {
    constructor() { super('ControlsHelpScene'); }

    init(data) {
        this.returnTo = data?.returnTo || null;
        this.resumeTarget = data?.resumeTarget || null;
    }

    create() {
        // dim BG
        this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.85).setOrigin(0, 0);

        // panel
        const panelW = 1100, panelH = 580;
        const px = (GAME_WIDTH - panelW) / 2;
        const py = (GAME_HEIGHT - panelH) / 2;
        drawPanel(this, px, py, panelW, panelH, { borderColor: 0xffd700 });

        this.add.text(GAME_WIDTH / 2, py + 50, '🎮 কন্ট্রোল গাইড', {
            fontFamily: FONT_DISPLAY, fontSize: '38px', color: '#ffd700',
            stroke: '#000', strokeThickness: 4, fontStyle: '800'
        }).setOrigin(0.5);

        this.add.text(GAME_WIDTH / 2, py + 95, 'CONTROLS REFERENCE', {
            fontFamily: FONT_PIXEL, fontSize: '11px', color: '#ffaa00'
        }).setOrigin(0.5);

        const leftX = GAME_WIDTH / 2 - 260;
        const rightX = GAME_WIDTH / 2 + 260;
        const topY = py + 140;

        this.add.text(leftX, topY, '⌨ কীবোর্ড', {
            fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#88ccff', fontStyle: '700'
        }).setOrigin(0.5);
        this.add.text(rightX, topY, '📱 মোবাইল টাচ', {
            fontFamily: FONT_DISPLAY, fontSize: '24px', color: '#88ff88', fontStyle: '700'
        }).setOrigin(0.5);

        const kb = [
            ['A / ←', 'বামে চলো'],
            ['D / →', 'ডানে চলো'],
            ['W / ↑', 'লাফ দাও'],
            ['S / ↓', 'বসে পড়ো'],
            ['J / Z', 'হালকা ঘুষি'],
            ['K / X', 'মাঝারি লাথি'],
            ['L / C', 'ভারী মার'],
            ['U / V', 'বিশেষ মুভ (২৫ এনার্জি)'],
            ['I / B', 'সুপার মুভ (১০০ এনার্জি)'],
            ['O / N', 'ব্লক / প্রতিরোধ'],
            ['P / ESC', 'বিরতি (Pause)'],
            ['M', 'মিউট']
        ];
        const tc = [
            ['◀ ▶ ▲ ▼', 'D-pad — চলাচল'],
            ['L (লাল)', 'হালকা ঘুষি'],
            ['M (কমলা)', 'মাঝারি লাথি'],
            ['H (লাল)', 'ভারী মার'],
            ['B (নীল)', 'ব্লক'],
            ['S (বেগুনি)', 'বিশেষ মুভ'],
            ['SUPER', 'সুপার মুভ'],
            ['ESC', 'স্ক্রিন বাইরে ট্যাপ']
        ];

        const renderList = (items, x, startY) => {
            items.forEach((it, i) => {
                const y = startY + i * 30;
                // key chip
                const chip = this.add.graphics();
                chip.fillStyle(0xffd700, 1);
                const chipW = 110;
                chip.fillRoundedRect(x - 100, y - 12, chipW, 24, 5);
                chip.lineStyle(1.5, 0x000, 0.6);
                chip.strokeRoundedRect(x - 100, y - 12, chipW, 24, 5);
                this.add.text(x - 45, y, it[0], {
                    fontFamily: FONT_PIXEL, fontSize: '10px', color: '#000000', fontStyle: '700'
                }).setOrigin(0.5);
                this.add.text(x + 20, y, it[1], {
                    fontFamily: FONT_BODY, fontSize: '15px', color: '#ffffff', fontStyle: '500'
                }).setOrigin(0, 0.5);
            });
        };
        renderList(kb, leftX - 90, topY + 40);
        renderList(tc, rightX - 90, topY + 40);

        // close
        const label = this.resumeTarget ? '▶ লড়াই শুরু (ENTER)' : '▶ বন্ধ করুন (ESC)';
        makeButton(this, GAME_WIDTH / 2, py + panelH - 40, label, () => this.close(), {
            width: 380, height: 56, fontSize: '20px'
        });

        this.input.keyboard.once('keydown-ENTER', () => this.close());
        this.input.keyboard.once('keydown-ESC', () => this.close());
        this.input.keyboard.once('keydown-SPACE', () => this.close());
        this.input.keyboard.once('keydown-J', () => this.close());

        this.input.on('pointerdown', (p) => {
            const ax = p.x, ay = p.y;
            if (ax < px || ax > px + panelW || ay < py || ay > py + panelH) this.close();
        });

        this.events.once('shutdown', () => {
            this.input.keyboard.removeAllListeners();
            this.input.removeAllListeners();
        });
    }

    close() {
        AudioManager.sfx('menu_select');
        if (this.resumeTarget) {
            this.scene.stop();
            this.scene.resume(this.resumeTarget);
        } else if (this.returnTo) {
            this.scene.stop();
            this.scene.start(this.returnTo);
        } else {
            this.scene.stop();
        }
    }
}
